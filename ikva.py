import json, math, xml.etree.ElementTree as ET
from pathlib import Path
r=ET.parse('ik.osm').getroot()
nodes={x.get('id'):[float(x.get('lat')),float(x.get('lon'))] for x in r.findall('node')}
ways={w.get('id'):([nodes[x.get('ref')] for x in w.findall('nd')],{t.get('k'):t.get('v') for t in w.findall('tag')}) for w in r.findall('way')}
ids=['154523557','71594449','284855886','229124177','229124176','500663743']
corridor=ways[ids[0]][0][19:24]
for key in ids[1:]:
 p=ways[key][0]
 assert corridor[-1]==p[0]
 corridor+=p[1:]
def distance(a,b):return math.hypot((a[0]-b[0])*111200,(a[1]-b[1])*71400)
def snap(point,a,b):
 dx=(b[0]-a[0])*111200;dy=(b[1]-a[1])*71400
 t=max(0,min(1,((point[0]-a[0])*111200*dx+(point[1]-a[1])*71400*dy)/(dx*dx+dy*dy)))
 return [a[i]+t*(b[i]-a[i]) for i in [0,1]]
def change(data):
 out=next(x for x in data['rows'] if x[0]==57);back=next(x for x in data['rows'] if x[0]==58)
 a=data['paths'][out[10]]; b=data['paths'][back[10]]
 assert a[-1]==b[0]
 start=a[-1];end=back[8][0]['platform']
 p=snap(start,corridor[0],corridor[1]); assert distance(p,start)<.2
 q=snap(end,corridor[-2],corridor[-1]);assert distance(q,end)<30
 extension=[start]+corridor[1:-1]+[q]
 assert all(distance(x,y)>0 for x,y in zip(extension,extension[1:]))
 data['paths']['ikva-out']=a+extension[1:]
 data['paths']['ikva-back']=extension[::-1]+b[1:]
 shift=len(extension)-1
 out[10]='ikva-out';out[9]=[];out[8][-1]['index']=len(a)+shift-1
 back[10]='ikva-back';back[9]=[];back[8][0]['index']=0
 for s in back[8][1:]:s['index']+=shift
 assert data['paths'][out[10]][-1]==data['paths'][back[10]][0]
 print('Ikva',len(extension),round(sum(distance(x,y) for x,y in zip(extension,extension[1:]))),'m, waypoint offset',round(distance(q,end)),'m')
 return data
if __name__=='__main__':
 from PIL import Image,ImageDraw
 import base64,re,io
 s=Path('original.html').read_text()
 imgs=re.findall(r'data:image/webp;base64,([A-Za-z0-9+/=]+)',s)
 for index,raw in enumerate(imgs[:2]):
  old=Image.open(io.BytesIO(base64.b64decode(raw))).convert('RGB')
  print(old.size)
  # Extend only the area west of the existing image. Preserve the original pixels.
  scale=old.width/7800;w=round(1200*scale)
  dark=old.getpixel((0,0))[0]<80
  bg='#172332' if dark else '#f2f2ee'
  new=Image.new('RGB',(w+old.width,old.height),bg)
  new.paste(old,(w,0))
  layer=Image.new('RGB',(w,old.height),bg); d=ImageDraw.Draw(layer)
  def xy(p):return (( (p[1]-25.72)*71400+5000)*scale,((50.1-p[0])*111200+4400)*old.height/8500)
  for _,(pts,tags) in ways.items():
   typ=tags.get('highway')
   if not typ:continue
   if typ in ['path','footway','track','steps','cycleway']:continue
   major=typ in ['trunk','primary','secondary','tertiary']
   pts=[xy(p) for p in pts]
   d.line(pts,fill=('#526278' if dark else '#d8d9d4'),width=max(1,round((18 if major else 6)*scale)),joint='curve')
   d.line(pts,fill=('#29394a' if dark else '#ffffff'),width=max(1,round((11 if major else 3)*scale)),joint='curve')
  new.paste(layer,(0,0))
  new.save('west-'+('dark' if dark else 'light')+'.webp',quality=88)
