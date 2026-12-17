# Monkey Mind Uplifting

[Explore the website](https://theabsoluteinterface.github.io/monkey-mind-uplifting/)

An interactive thought experiment about whether an AI memory aid could extend what a monkey can learn. Monkeys are already sentient. The two dot clouds use a common stylized cortical template, not a measured interspecies comparison. Dot count, scale and color illustrate an idea, not neural activity or a measure of intelligence.

## Run locally

Run `python3 -m http.server 8000` in the repository and open http://localhost:8000. No build step or external APIs. GitHub Pages serves the root of `main`.

Scroll the story or use the simulation stage buttons. If your device prefers reduced motion, the comparison switches between still frames instead. Ambient audio is optional and synthesized locally. Support links go to the creator's [GitHub Sponsors page](https://github.com/sponsors/TheAbsoluteInterface?frequency=one-time), not a separate research fund.

## Credits

- Opening image: [Bonnet macaque looking at its hand](https://unsplash.com/photos/YGekVecW_bU) by Vishu Joo. Closing portrait: [Black and brown monkey on black background](https://unsplash.com/photos/MpTAdygyG34) by Abhijit Sinha. Both under the [Unsplash License](https://unsplash.com/license), adapted and color-graded for the site.
- The projected particle positions in `assets/cortex.bin` are adapted from the [fsaverage5 left pial surface distributed with Nilearn](https://github.com/nilearn/nilearn/tree/main/nilearn/datasets/data/fsaverage5) (FreeSurfer template; [Nilearn license](assets/LICENSE-nilearn.txt)). Each sampled vertex uses four bytes: projected x, y, depth, and illumination. The monkey graphic is a stylization, not a scan.
- Inter and Instrument Serif, subset and self-hosted. [Inter license](assets/OFL.txt) · [Instrument Serif license](assets/OFL-Serif.txt).
- Background reading: [The New York Declaration on Animal Consciousness](https://sites.google.com/nyu.edu/nydeclaration/declaration).
