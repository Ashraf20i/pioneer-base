# Pioneer Base 3D: post-hackathon improvements (branch `gagner-3d`)

The web version (index.html + js/) is the version submitted and judged. It stays frozen.
All changes below are in the Unity 3D version only.

## 1. Science fix
- Mars surface dose corrected from 0.67 to **0.64 mSv/day** (dose equivalent measured by
  Curiosity RAD, Hassler et al. 2014, Science 343). Updated in GameData.cs, the radiation
  tech question and the loading tip. The frozen web version still shows 0.67.
