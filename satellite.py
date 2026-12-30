import rasterio as rio,numpy as np
from rasterio.warp import transform_bounds,reproject,Resampling
from rasterio.transform import from_bounds
source="https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/35/U/MR/2025/9/S2B_35UMR_20250922_0_L2A/TCI.tif"
bbox=(25.607,50.04,25.807,50.18)
print(transform_bounds(4326,32635,*bbox),flush=True)
with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",GDAL_HTTP_TIMEOUT='40',GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES',GDAL_HTTP_MULTIRANGE='SERIAL'):
 with rio.open('/vsicurl/'+source) as ds:
  print(ds.bounds,flush=True)
  w=ds.window(*transform_bounds(4326,ds.crs,*bbox)).round_offsets().round_lengths()
  data=ds.read(window=w)
  out=np.zeros((3,1428,1560),dtype='uint8')
  out=np.zeros((3,1560,1428),dtype='uint8')
  reproject(data,out,src_transform=ds.window_transform(w),src_crs=ds.crs,dst_transform=from_bounds(*transform_bounds(4326,3857,*bbox),1428,1560),dst_crs='EPSG:3857',resampling=Resampling.bilinear)
  print(np.mean(out),np.mean(out[0]==0),flush=True)
  with rio.open('sat.jpg','w',driver='JPEG',width=1428,height=1560,count=3,dtype='uint8',quality=87) as f:f.write(out)
