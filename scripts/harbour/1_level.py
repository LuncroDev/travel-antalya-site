# Step 1: level the horizon of the photo and cut the largest 4:3 picture out of it.
import cv2, numpy as np
import os
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
im = cv2.imread(REPO + '/images/editorial/kaleici-marina.jpg')
ang = -3.2951298668                      # slope of the horizon, fitted on 73 points between x 1180 and 1900
h, w = im.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), ang, 1.0)
rot = cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_LANCZOS4); cv2.imwrite('rot.png', rot)
x, y, cw, ch = 42, 48, 1780, 1335
cv2.imwrite('level.png', rot[y:y + ch, x:x + cw])
