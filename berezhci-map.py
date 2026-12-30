from berezhci import ways,nodes
from PIL import Image,ImageDraw
for kind in ['dark','light']:
 dark=kind=='dark'
 scale=.44;w=round(3500*scale)
 bg='#172332' if dark else '#f2f2ee'
 im=Image.new('RGB',(w,3740),bg); d=ImageDraw.Draw(im)
 def xy(p):return (((p[1]-25.72)*71400+8500)*scale,((50.1-p[0])*111200+4400)*scale)
 for _,(pts,tags) in ways.items():
  typ=tags.get('highway')
  if not typ or typ in ['path','footway','track','steps','cycleway']:continue
  if not all(n in nodes for n in pts):continue
  major=typ in ['trunk','primary','secondary','tertiary']
  points=[xy(nodes[n]) for n in pts]
  d.line(points,fill=('#526278' if dark else '#d8d9d4'),width=max(1,round((18 if major else 6)*scale)),joint='curve')
  d.line(points,fill=('#29394a' if dark else '#ffffff'),width=max(1,round((11 if major else 3)*scale)),joint='curve')
 im.save('berezhci-'+kind+'.webp',quality=88)
