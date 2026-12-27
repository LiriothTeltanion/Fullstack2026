// Local responses for exercises that normally contact third-party services.
const posts = [
  { userId: 1, id: 1, title: "Studio notes", body: "Check the keyboard stand." },
  { userId: 2, id: 2, title: "Rehearsal", body: "Bring the set list." },
];
const client = {
  create() {
    return this;
  },
  async get(url) {
    const id = Number(url.split("/").pop());
    return { status: 200, data: id ? posts.find(p => p.id === id) : posts };
  },
  async request({ url, method, data }) {
    if (method === "get") return this.get(url);
    const id = Number(url.split("/").pop());
    if (method === "delete") {
      const index = posts.findIndex(p => p.id === id);
      if (index !== -1) posts.splice(index, 1);
      return { status: 200, data: {} };
    }
    const row = { ...data, id: id || posts.length + 1 },
      index = posts.findIndex(p => p.id === id);
    if (index === -1) posts.push(row);
    else posts[index] = row;
    return { status: method === "post" ? 201 : 200, data: row };
  },
};
export default client;
