"""Provision the browser-only Python runtime from pinned archives. No pip or local installation."""
import argparse
import base64
import hashlib
import io
import json
import tarfile
import urllib.request
import zipfile
from pathlib import Path

PINS = {
    "pyodide": {
        "version": "314.0.8",
        "dist": "https://registry.npmjs.org/pyodide/-/pyodide-314.0.8.tgz",
        "integrity": "sha512-74Wq1kXOC+CCEzAfxuRAO701nAcCMLjf8NrwvWpu8S41dVMXwXmLQ05dYB+F4e46AdnGo0oq7YHSVUpHsoarLQ=="
    },
    "django": {
        "version": "5.2.20",
        "url": "https://files.pythonhosted.org/packages/57/23/f91e3911198229e639be6984c690dba7aef21c05f72390ebc5d517c01f8b/django-5.2.20-py3-none-any.whl",
        "sha256": "3b06f7a4843dea6bc14e33daf2044a40dc6df8c2105765ea03a29c64b61be0e0"
    },
    "djangorestframework": {
        "version": "3.16.1",
        "url": "https://files.pythonhosted.org/packages/b0/ce/bf8b9d3f415be4ac5588545b5fcdbbb841977db1c1d923f7568eeabe1689/djangorestframework-3.16.1-py3-none-any.whl",
        "sha256": "33a59f47fb9c85ede792cbf88bde71893bcda0667bc573f784649521f1102cec"
    },
    "asgiref": {
        "version": "3.14.0",
        "url": "https://files.pythonhosted.org/packages/22/62/76b8e809b368d014dc5bca2da3ff766ffeb23b583eab3de8a34f40fcedb1/asgiref-3.14.0-py3-none-any.whl",
        "sha256": "45b323f140cf35211151344b25541a7221a54ac103353dff0eb9ef3a70817bf9"
    },
    "sqlparse": {
        "version": "0.6.1",
        "url": "https://files.pythonhosted.org/packages/df/ff/2fee788e82e75be8f210c65c5d103bf44c880e3769c884652a4cd911b8ba/sqlparse-0.6.1-py3-none-any.whl",
        "sha256": "3be5a72d04c873d690d7c6dedd33d6fae2ef82759881ceec02fc2efd0cba564f"
    },
    "tzdata": {
        "version": "2026.6",
        "url": "https://files.pythonhosted.org/packages/0a/66/9a06c2227fedfd4919f0eaaa8b94377d9730882a7e4f95823c9a331ab5e1/tzdata-2026.6-py2.py3-none-any.whl",
        "sha256": "0a10eec6e13ef16b627fabed9a5f2ba61a62b1c67f327305f4e7e412a70b4aec"
    }
}
HASHES = {
    "PYODIDE-LICENSE.txt": "1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5",
    "PYTHON-LICENSE.txt": "b0e25a78cffb43f4d92de8b61ccfa1f1f98ecbc22330b54b5251e7b6ba010231",
    "README.md": "7d434f487a81a9ea4944000fbbb5a771da89ca32fd1ff5edca0c5954b90cedec",
    "asgiref-LICENSE-1.txt": "b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669",
    "asgiref.zip": "45b323f140cf35211151344b25541a7221a54ac103353dff0eb9ef3a70817bf9",
    "dependencies.json": "15384814a9f5fb16ade60571437d566aeae702acb97ecca93f06ffbd5d5068d1",
    "django-LICENSE-1.txt": "32769bcf330ea05f48578d28e005ee69b8d2ddb1bf76457fd579726d6f5d4546",
    "django-LICENSE-2.txt": "b846415d1b514e9c1dff14a22deb906d794bc546ca6129f950a18cd091e2a669",
    "django-LICENSE-3.txt": "765e2b1e339fef8d3e9f12892e7e072a8be309996a0be43ffc5796398ec4e7d4",
    "django.zip": "3b06f7a4843dea6bc14e33daf2044a40dc6df8c2105765ea03a29c64b61be0e0",
    "djangorestframework-LICENSE-1.txt": "cc12b0b85368972177ebf422089419b9fe3eea5729fecb11105c640f6eeaccd4",
    "djangorestframework.zip": "33a59f47fb9c85ede792cbf88bde71893bcda0667bc573f784649521f1102cec",
    "pyodide-lock.json": "5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010",
    "pyodide.asm.mjs": "22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972",
    "pyodide.asm.wasm": "e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329",
    "pyodide.js": "d4e1e0f06c29162eadf0c3f323c746884242b257d1faa94760442a4ac929e9a1",
    "pyodide.mjs": "1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70",
    "python_stdlib.zip": "2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28",
    "sqlparse-LICENSE-1.txt": "fee330a5b516ad49a8453b0ea6813c89cb8ec4e0f34007946f6efabd0271e399",
    "sqlparse-LICENSE-2.txt": "c1938235b80d39e93138eae89edc3af67e18ecbc40d266529fa57b2dce426310",
    "sqlparse.zip": "3be5a72d04c873d690d7c6dedd33d6fae2ef82759881ceec02fc2efd0cba564f",
    "tzdata-LICENSE-1.txt": "df58f69ea88683035d720b5375bcef0cf5aeaa98a1d098d572e0992c378deb46",
    "tzdata-LICENSE-2.txt": "c71d239df91726fc519c6eb72d318ec65820627232b2f796219e87dcf35d0ab4",
    "tzdata.zip": "0a10eec6e13ef16b627fabed9a5f2ba61a62b1c67f327305f4e7e412a70b4aec"
}
TEXT_FILES = {
    "PYTHON-LICENSE.txt": "https://raw.githubusercontent.com/python/cpython/3.14/LICENSE",
    "PYODIDE-LICENSE.txt": "https://raw.githubusercontent.com/pyodide/pyodide/314.0.8/LICENSE"
}


def retrieve(url):
    """Transport download, always followed by an integrity check."""
    with urllib.request.urlopen(url, timeout=100) as response:
        if not response.geturl().startswith("https://"):
            raise ValueError("Expected an HTTPS resource.")
        return response.read(30_000_000)


def verify(condition, name):
    if not condition:
        raise ValueError("Integrity mismatch for " + name)


def provision(target, check):
    """Copy only exact expected files. Do not extract arbitrary archive paths."""
    def valid(path):
        return path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == HASHES[path.name]

    def install(name, data):
        output = target / name
        verify(hashlib.sha256(data).hexdigest() == HASHES[name], name)
        if valid(output):
            return
        if output.exists():
            raise FileExistsError("Preserve the existing file and deploy into a clean folder: " + name)
        with output.open("xb") as stream:
            stream.write(data)

    missing = {name for name in HASHES if not valid(target / name)}
    if missing and check:
        raise ValueError("Missing or modified runtime assets: " + ", ".join(sorted(missing)))
    if not missing:
        print("Verified", len(HASHES), "browser assets.")
        return
    target.mkdir(exist_ok=True, parents=True)
    for name, url in TEXT_FILES.items():
        if name in missing:
            install(name, retrieve(url))
    py = PINS["pyodide"]
    raw = retrieve(py["dist"])
    actual = "sha512-" + base64.b64encode(hashlib.sha512(raw).digest()).decode("ascii")
    verify(actual == py["integrity"], "pyodide")
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as archive:
        for item in archive:
            name = item.name.removeprefix("package/")
            if item.isfile() and name in HASHES:
                install(name, archive.extractfile(item).read())
    for package, metadata in PINS.items():
        if package == "pyodide":
            continue
        wheel = retrieve(metadata["url"])
        verify(hashlib.sha256(wheel).hexdigest() == metadata["sha256"], package)
        install(package + ".zip", wheel)
        with zipfile.ZipFile(io.BytesIO(wheel)) as archive:
            names = [n for n in archive.namelist()
                     if ".dist-info/" in n and any("/" + t in n.upper()
                                                   for t in ("LICENSE", "COPYING", "NOTICE"))]
            for number, member in enumerate(names, start=1):
                install(f"{package}-LICENSE-{number}.txt", archive.read(member))
    install("dependencies.json", (json.dumps(PINS, indent=2) + "\n").encode())
    provision(target, True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Offline integrity check only")
    folder = Path(__file__).resolve().parents[1] / "python-demo" / "runtime"
    parser.add_argument("--output", type=Path, default=folder)
    opts = parser.parse_args()
    provision(opts.output, opts.check)
