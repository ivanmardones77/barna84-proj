import numpy as np, cv2
from PIL import Image
def cutout(path):
    im=Image.open(path).convert('RGBA'); a=np.array(im)
    if a[:,:,3].min()<250:  # ya tiene alfa
        al=a[:,:,3].copy()
    else:
        rgb=a[:,:,:3].astype(int); h,w=al_shape=rgb.shape[:2]
        white=(rgb.min(2)>232)&((rgb.max(2)-rgb.min(2))<18)
        m=np.zeros((h+2,w+2),np.uint8); bg=np.zeros((h,w),np.uint8)
        wh=white.astype(np.uint8)
        n,lab=cv2.connectedComponents(wh,connectivity=4)
        border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
        bgm=np.isin(lab,list(border))
        al=np.where(bgm,0,255).astype(np.uint8)
        pure=((rgb.min(2)>244)&((rgb.max(2)-rgb.min(2))<10)).astype(np.uint8)
        n2,lab2,st2,_=cv2.connectedComponentsWithStats(pure,connectivity=4)
        for j in range(1,n2):
            if st2[j,cv2.CC_STAT_AREA]>max(40,0.00035*rgb.shape[0]*rgb.shape[1]): al[lab2==j]=0
        # halo: píxeles claros y poco saturados pegados al fondo
        for _ in range(3):
            edge=(cv2.dilate((al==0).astype(np.uint8),np.ones((3,3)))>0)&(al>0)
            light=(rgb.min(2)>190)&((rgb.max(2)-rgb.min(2))<40)
            al[edge&light]=0
    a[:,:,3]=al
    return a
def bbox(a,th=40):
    ys,xs=np.nonzero(a[:,:,3]>th); return xs.min(),ys.min(),xs.max(),ys.max()
