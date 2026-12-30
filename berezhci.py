import json, math, xml.etree.ElementTree as ET, heapq
from pathlib import Path
from ikva import distance,snap
root=ET.parse('berezhci.osm').getroot()
nodes={n.get('id'):[float(n.get('lat')),float(n.get('lon'))] for n in root.findall('node')}
ways={w.get('id'):([n.get('ref') for n in w.findall('nd')],{t.get('k'):t.get('v') for t in w.findall('tag')}) for w in root.findall('way')}
allowed={'trunk','primary','secondary','tertiary','unclassified','residential','trunk_link','primary_link','secondary_link','tertiary_link','living_street'}
roads={k:(p,t) for k,(p,t) in ways.items() if t.get('highway') in allowed and t.get('access') not in ['private','no'] and t.get('motor_vehicle') not in ['private','no'] and t.get('bus')!='no'}
graph={}
for key,(p,t) in roads.items():
 if t.get('oneway')=='yes' or t.get('junction')=='roundabout': continue # only bidirectional roads to avoid unverified detours
 for a,b in zip(p,p[1:]):
  if a not in nodes or b not in nodes:continue
  w=distance(nodes[a],nodes[b])
  if w==0:continue
  for x,y in [(a,b),(b,a)]:graph.setdefault(x,[]).append((y,w,key))
start=[50.120957,25.686858];end=[50.09812540888501,25.610580804637895]
def nearest(p):
 best=(1e9,None,None,None)
 for key,(ids,t) in roads.items():
  for a,b in zip(ids,ids[1:]):
   if a not in graph or b not in graph or not any(v==b and k==key for v,w,k in graph[a]):continue
   q=snap(p,nodes[a],nodes[b]);d=distance(p,q)
   if d<best[0]:best=(d,a,b,q)
 return best
def path(a,b):
 d1,x,y,pa=nearest(a);d2,z,w,pb=nearest(b)
 print('snap', d1, d2, (x,y), (z,w))
 for label,p,u,v in [('start',pa,x,y),('end',pb,z,w)]:
  nodes[label]=p;graph[label]=[]
  for i in [u,v]:
   dist=distance(nodes[i],p);key=next(k for j,_,k in graph[u] if j==v)
   graph[label].append((i,dist,key));graph[i].append((label,dist,key))
 seen={};dist={'start':0};queue=[(0,'start')]
 while queue:
  cost,u=heapq.heappop(queue)
  if cost!=dist[u]:continue
  if u=='end':break
  for v,l,k in graph[u]:
   t=roads[k][1];factor={'trunk':1,'primary':1,'secondary':1,'tertiary':1,'unclassified':1.4,'residential':2.4,'living_street':3}.get(t['highway'],1)
   c=cost+l*factor
   if c<dist.get(v,math.inf):dist[v]=c;seen[v]=(u,k);heapq.heappush(queue,(c,v))
 assert 'end' in seen
 v='end';parts=[v];keys=[]
 while v!='start':
  v,k=seen[v];parts.append(v);keys.append(k)
 parts=parts[::-1];keys=keys[::-1]
 path=[nodes[k] for k in parts]
 print('distance',sum(distance(x,y) for x,y in zip(path,path[1:])))
 for k in dict.fromkeys(keys):print(k,roads[k][1].get('name'),roads[k][1].get('ref'),roads[k][1].get('highway'))
 return path,keys
if __name__=='__main__':
 d=json.loads(Path('dist/timetable.js').read_text()[len('window.kmTrips='):-1])
 start=d['paths']['s1'][-1]
 end=d['rows'][0][8][0]['platform']
 print('actual road start',start,'end',end)
 p,k=path(start,end)
 Path('berezhci-candidate.json').write_text(json.dumps({'path':p,'way_ids':list(dict.fromkeys(k))},ensure_ascii=False))
 print('coords',p[0],p[-1],len(p))
