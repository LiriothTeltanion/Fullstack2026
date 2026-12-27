"""In-browser course harness. Never invoked through a host Python process."""
import builtins,contextlib,datetime as dt,io,json,os,random,runpy,sys,traceback,types
from pathlib import Path
from types import SimpleNamespace as NS

request = json.loads(request_json)
exercise,entry,answers=request['id'],request['entry'],request['answers'].split('\n')
sys.argv=[entry]
sys.path.insert(0,'/course')
random.seed(23)
position=0
chart=[]
# Deliberately stop if a script asks for more lines. A separate run starts from a clean filesystem.
class NeedInput(BaseException): pass
class BoundedIO(io.StringIO):
    def write(self,s):
        if self.tell()+len(s)>60000:raise RuntimeError('Output limit reached. Try a smaller example.')
        return super().write(s)
transcript=BoundedIO()
def read_answer(prompt=''):
    global position
    print(prompt,end='')
    if position>=len(answers):raise NeedInput('Add the next answer on a new line and run again.')
    line=answers[position]
    position+=1
    print('••••' if exercise==17 else line)
    return line
builtins.input=read_answer

def module(name,**exports):
    value=types.ModuleType(name)
    vars(value).update(exports)
    sys.modules[name]=value
    return value

def fake_people():
    class People:
        n=0
        def name(self):
            self.n+=1
            return ['River Pine','Star Lake','Ash Hill','Cloud Sky','Sea Leaf'][self.n-1]
        def address(self):return 'Example Street '+str(self.n)
        def language_code(self):return ('es','he','en')[self.n%3]
    module('faker',Faker=People)

def request_fixtures():
    class Response:
        def __init__(self,url,**kwargs):
            self.url=url;self.status_code=200
        def __enter__(self):return self
        def __exit__(self,*args):pass
        def raise_for_status(self):pass
        def iter_content(self,chunk_size):
            count=int(self.url.split('/')[-1])
            for start in range(0,count,chunk_size):yield b'.'*min(chunk_size,count-start)
        def json(self):
            from urllib.parse import urlparse,parse_qs
            query=parse_qs(urlparse(self.url).query).get('q',['trending'])[0]
            heights=[61,150,125,72,360,195,219,98]
            return {'data':[{'id':f'{query}-{i+1}','images':{'original':{'height':str(h)}}} for i,h in enumerate(heights)]}
    class Session:
        def __enter__(self):return self
        def __exit__(self,*args):pass
        def get(self,url,**kwargs):return Response(url,**kwargs)
    module('requests',get=Response,Session=Session)
    if exercise==74:os.environ['GIPHY_API_KEY']='SAMPLE'
    if exercise==83:
        sizes=[int(s) for s in answers if s.strip()]
        if not (0<len(sizes)<=4 and all(1<=x<=500000 for x in sizes)):
            raise ValueError('Enter 1 to 4 sizes of at most 500000 bytes.')
        sys.argv.extend(['--attempts','3','--urls']+['https://local.invalid/'+str(n) for n in sizes])

def sample_weather():
    utc=dt.timezone.utc
    today=dt.datetime.now(utc).replace(hour=0,minute=0,second=0,microsecond=0)
    class Weather:
        def __init__(self,i=0):
            self.when=today+dt.timedelta(hours=3*i)
            self.humidity=48+((i//8)*13)+(i%6)
            self.status='Clouds'
            self.detailed_status='scattered clouds'
        def wind(self):return {'speed':4.1,'deg':185}
        def temperature(self,units):return {'temp':19+self.when.hour//4}
        def sunrise_time(self,timeformat):return today+dt.timedelta(hours=6)
        def sunset_time(self,timeformat):return today+dt.timedelta(hours=18)
        def reference_time(self,*args):return self.when
    class Client:
        def __init__(self,*args,**kwargs):
            self.connection=NS(close=lambda:None)
            self.city=NS(name='Paris',country='FR',lat=48.85,lon=2.35)
        def manager(self):return self
        weather_manager=geocoding_manager=airpollution_manager=city_id_registry=manager
        def weather_at_place(self,place):
            text=place.split(',');self.city.name=text[0];self.city.country=text[1] if len(text)>1 else ''
            return NS(weather=Weather(),location=self.city)
        def weather_at_id(self,cid):return NS(weather=Weather(),location=self.city)
        def ids_for(self,query,**kwargs):return [(123,query,None,None,None)]
        def geocode(self,*args,**kwargs):return [self.city] if self.city.name.lower()=='paris' else []
        def air_quality_at_coords(self,*args):return NS(aqi=2,no2=8,pm10=12)
        def forecast_at_place(self,*args):return NS(forecast=NS(weathers=[Weather(i) for i in range(24)]))
    module('pyowm',OWM=Client);os.environ['OWM_API_KEY']='SAMPLE'
    if exercise==94:
        module('pytz',timezone=lambda *_:utc)
        module('matplotlib',pyplot=module('matplotlib.pyplot'))
        source=runpy.run_path(entry)
        labels,values=source['_three_day_humidity'](Client(),answers[0],tzname='UTC')
        print('Sample humidity · '+answers[0])
        for label,value in zip(labels,values):
            print(label,value,'%');chart.append((label,value))
        return True
    return False

def greetings():
    buttons={}
    class Widget:
        def __init__(self,*a,**kw):
            if 'command' in kw:buttons[kw['text']]=kw['command']
        def noop(self,*args,**kwargs):pass
        pack=bind=focus=title=geometry=destroy=delete=noop
        def get(self):return current_name
        def config(self,text):print(text)
        def mainloop(self):
            nonlocal current_name
            for current_name in answers:buttons['Greet']()
    current_name=''
    module('tkinter',Tk=Widget,Entry=Widget,Label=Widget,Frame=Widget,Button=Widget,LEFT='left',END='end')

def convert_file():
    dictionary={'Today I am learning Python.':'今日はPythonを学んでいます。','I like making small useful tools.':'小さくて役に立つ道具を作るのが好きです。','Hello':'こんにちは','Thank you':'ありがとう','Good morning':'おはようございます'}
    def lookup(s):
        if s.strip() not in dictionary:raise ValueError('Unknown phrase. Select one of the examples listed in the instructions.')
        return dictionary[s.strip()]
    converter=runpy.run_path(entry)
    Path('sample.txt').write_text('\n'.join(answers),'utf-8')
    converter['translate_file'](Path('sample.txt'),Path('result.txt'),lookup)
    print(Path('result.txt').read_text('utf-8'))

def django_api():
    sys.path.insert(0,'/packages')
    # This interpreter belongs to a disposable single-message Web Worker.
    # There is no second request or shared database in this process. Emscripten
    # still reports its JS loop, even when running a purely synchronous cell.
    os.environ['DJANGO_ALLOW_ASYNC_UNSAFE']='true'
    os.environ.update(DJANGO_SETTINGS_MODULE='config.settings',MEMES_USE_SQLITE='1',DJANGO_DEBUG='1')
    from config import settings
    settings.DATABASES['default']['NAME']=':memory:'
    settings.USE_I18N=False
    import django
    django.setup()
    from django.core.management import call_command
    from rest_framework.test import APIClient
    from memes.models import User,MemeTemplate
    call_command('migrate',interactive=False,verbosity=0)
    user=User.objects.create_user(username='visitor')
    template=MemeTemplate.objects.create(name='Two-line card',image_url='https://example.invalid/sample.png')
    client=APIClient()
    client.force_authenticate(user=user)
    if len(answers)!=3:raise ValueError('Enter two captions and one rating.')
    def exchange(method,path,payload=None):
        response=getattr(client,method)(path,payload,format='json')
        print(method.upper(),path,'→',response.status_code)
        print(json.dumps(response.data,indent=2,ensure_ascii=False))
        if response.status_code>=400:raise ValueError('The API rejected this input.')
        return response.data
    created=exchange('post','/api/memes/',dict(template=template.pk,top_text=answers[0],bottom_text=answers[1]))
    exchange('post','/api/memes/'+str(created['id'])+'/rate/',dict(value=int(answers[2])))
    exchange('get','/api/memes/top/')

def run():
    if exercise==4:return django_api()
    if exercise==52:greetings()
    if exercise==67:fake_people()
    if exercise in (74,83,84):request_fixtures()
    if exercise in (93,94) and sample_weather():return
    if exercise==82:return convert_file()
    if exercise==84:
        import unittest
        tests=unittest.defaultTestLoader.discover('tests')
        result=unittest.TextTestRunner(verbosity=2).run(tests)
        if not result.wasSuccessful() or not result.testsRun:raise RuntimeError('Unit tests failed.')
        return
    if exercise==24:sys.argv.extend(['--mode','encrypt','--shift','3','--text='+answers[0]])
    if exercise==39:sys.argv.extend(['--target',str(int(answers[0])),'--n','450','--seed','42'])
    if exercise==54 and not 1<=int(answers[0])<=150:raise ValueError('Use a length from 1 to 150.')
    if exercise==32 and int(answers[0])>10**9:raise ValueError('Use a number up to one billion.')
    if exercise==19 and len(answers)>1 and int(answers[1])>500:raise ValueError('Use a length of 500 or less.')
    runpy.run_path(entry,run_name='__main__')
    if exercise in (73,75,77,78):
        for f in sorted(Path('.').glob('*.json')):
            print('\n'+f.name+'\n'+f.read_text('utf8')[:2400])

problem=None
with contextlib.redirect_stdout(transcript),contextlib.redirect_stderr(transcript):
    try:run()
    except SystemExit as stop:
        if stop.code not in (None,0):problem=str(stop)
    except NeedInput as need:problem=str(need)
    except BaseException as fault:
        problem=f'{type(fault).__name__}: {fault}'
        traceback.print_exc(limit=4)
json.dumps(dict(success=not problem,output=transcript.getvalue(),error=problem,chart=chart,read=position,version=sys.version.split()[0]),ensure_ascii=False)
