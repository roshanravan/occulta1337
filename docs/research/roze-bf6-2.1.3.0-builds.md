# ROZE Data-Optimized Weapon Builds

# ROZE   /   Made for Enders   /   BF6 multiplayer 2.1.3.0

# On moving spread

I’ve spent the better part of a year bitching about how long it takes for spread to reset in this game without giving a great deal of thought to what it actually resets to.

# Take the NSW4, for instance. Both 30-round builds in the Carbines tab take about 135ms to reset after a three-round burst in the sim. If you’re strafing you can wait a week between bursts and you’ll still have 0.32° base spread with the Folding Stubby, as opposed to 0.22° with the Ribbed Stubby. I haven’t tested exactly when the penalty kicks in if you start moving between bursts.

I gave all 45 automatics 0.32° and 0.22° moving spread in turn, leaving everything else alone. At 60m the AK-205 goes from hitting 60.3% of its shots to 72.9%, i.e. an extra hit per eight rounds fired. The TR-7 goes from 23.3% to 25%. You get your extra hit every 59 rounds or so.

Average hitrate while strafing. Each gun counts equally. I simulated 100,000 eight-round bursts per gun per range using the same random draws for both runs. All eight shots count. Gains in percentage points, calculated before rounding.

| Range | 0.32° | 0.22° | Gain (pp) | Guns improved |
| :---- | :---: | :---: | :---: | :---: |
| **10 m** | 98.4% | **98.7%** | \+0.4 | 42 / 45 |
| **20 m** | 86.4% | **88.7%** | \+2.3 | 45 / 45 |
| **25 m** | 78.3% | **81.5%** | \+3.2 | 45 / 45 |
| **30 m** | 70.3% | **74.3%** | \+4.0 | 45 / 45 |
| **35 m** | 62.9% | **67.6%** | \+4.7 | 45 / 45 |
| **40 m** | 56.3% | **61.5%** | \+5.2 | 45 / 45 |
| **50 m** | 46.0% | **51.2%** | \+5.2 | 45 / 45 |
| **60 m** | 38.4% | **43.2%** | \+4.8 | 45 / 45 |
| **75 m** | 29.1% | **34.9%** | \+5.8 | 45 / 45 |

# Moving spread vs. recoil reduction

I doubt anyone needs much convincing of the merits of moving accuracy on the AK-205. I was rather less sold on giving up a tier of recoil reduction on the M433, of all things, given its 831RPM ROF.

At 30m the M433 with Extended, Stippled Stubby and Violet kills in eight rounds or fewer 73.1% of the time standing still and 50.2% strafing. With Light and Rubberized Vertical this drops to 69.9% standing still, but goes up to 57.4% strafing.

# If you strafe in a third of your engagements at 30m you’re already better off with Light. The actual figures are 31% at 30m and 37% at 40m. I was being a bit optimistic when I said 20%.

The NSW4 is one of the better arguments for keeping the extra recoil reduction. At 40m you’d have to strafe 60% of the time for Standard Suppressor and Ribbed Stubby to beat Hybrid L and Folding Stubby in eight rounds. I’m partial to the former anyway as it also gives you a 133ms sprintout as opposed to 167ms.

# Moving ADS hitrate by weapon

0.32° / 0.22°, in percent. The FTK tables use each weapon’s actual spread and stop on a kill.

| Full auto | 20 m | 30 m | 40 m | 60 m | 75 m |
| :---- | :---: | :---: | :---: | :---: | :---: |
| **B36A4** | 87.2 / 90.1 | 69.0 / 73.2 | 53.7 / 58.7 | 36.2 / 39.7 | 27.5 / 32.0 |
| **EF88** | 90.4 / 93.0 | 73.3 / 77.9 | 57.6 / 63.4 | 38.6 / 43.0 | 29.5 / 34.6 |
| **L85A3** | 93.3 / 95.4 | 78.0 / 82.9 | 62.4 / 69.0 | 42.0 / 47.6 | 32.0 / 38.2 |
| **SOR-556** | 96.7 / 97.7 | 86.7 / 91.5 | 72.6 / 80.7 | 49.0 / 57.9 | 37.1 / 46.3 |
| **Mk 24** | 82.2 / 85.4 | 63.1 / 67.5 | 49.0 / 53.8 | 33.2 / 37.1 | 25.1 / 30.4 |
| **AK4D** | 86.6 / 89.8 | 67.4 / 72.2 | 51.8 / 57.2 | 34.9 / 38.8 | 26.5 / 31.5 |
| **TR-7** | 61.4 / 63.6 | 43.5 / 45.6 | 33.5 / 35.5 | 23.3 / 25.0 | 17.8 / 21.0 |
| **M433** | 75.8 / 78.5 | 57.1 / 60.5 | 44.2 / 47.7 | 30.2 / 33.1 | 23.0 / 27.2 |
| **VCR-2** | 72.9 / 75.3 | 54.3 / 57.4 | 41.9 / 45.0 | 28.6 / 31.0 | 21.7 / 25.5 |
| **KORD 6P67** | 91.6 / 94.1 | 75.8 / 80.1 | 61.2 / 66.8 | 41.9 / 46.8 | 32.2 / 38.0 |
| **M16 auto** | 81.4 / 84.2 | 62.1 / 65.2 | 47.7 / 51.2 | 32.1 / 34.3 | 24.3 / 27.8 |
| **NVO-228E** | 89.2 / 92.1 | 71.6 / 76.4 | 56.2 / 62.2 | 38.2 / 42.8 | 29.0 / 34.9 |
| **M4A1** | 78.4 / 81.1 | 59.4 / 62.7 | 45.9 / 49.5 | 31.3 / 33.9 | 23.8 / 27.7 |
| **BROD 3** | 83.0 / 85.9 | 64.2 / 68.1 | 49.9 / 54.3 | 33.8 / 37.1 | 25.7 / 30.3 |
| **QBZ-192** | 90.9 / 93.2 | 74.1 / 78.6 | 58.1 / 63.8 | 38.3 / 42.5 | 28.8 / 33.7 |
| **GRT auto** | 83.5 / 86.4 | 64.9 / 68.8 | 50.5 / 55.1 | 34.4 / 37.8 | 26.2 / 30.9 |
| **M277** | 78.0 / 80.7 | 58.2 / 61.3 | 44.5 / 47.4 | 30.0 / 31.9 | 22.7 / 26.0 |
| **M417 A2** | 85.8 / 88.8 | 66.8 / 71.1 | 51.5 / 56.5 | 34.5 / 38.2 | 26.2 / 30.9 |
| **SOR-300SC** | 94.5 / 96.2 | 80.2 / 85.1 | 64.4 / 71.5 | 42.8 / 48.9 | 32.3 / 39.0 |
| **SG 553R** | 81.5 / 84.5 | 62.8 / 66.6 | 48.8 / 53.0 | 33.3 / 36.6 | 25.3 / 29.9 |
| **NSW4** | 89.2 / 91.9 | 71.3 / 75.5 | 55.6 / 60.7 | 37.1 / 40.6 | 28.1 / 32.5 |
| **AK-205** | 98.2 / 99.2 | 94.1 / 96.4 | 84.4 / 91.0 | 60.3 / 72.9 | 45.2 / 58.2 |
| **SGX** | 86.8 / 89.6 | 69.0 / 72.9 | 54.1 / 59.0 | 36.8 / 40.3 | 28.1 / 32.7 |
| **PW5A3** | 94.6 / 96.3 | 80.3 / 84.9 | 65.5 / 71.7 | 44.3 / 49.8 | 33.7 / 39.6 |
| **PP-19** | 96.6 / 97.5 | 86.4 / 90.7 | 72.4 / 79.8 | 48.9 / 56.9 | 36.9 / 45.2 |
| **SCW-10** | 76.9 / 79.7 | 57.8 / 61.4 | 44.8 / 48.4 | 30.6 / 33.5 | 23.3 / 27.6 |
| **RSPR** | 78.5 / 81.3 | 59.2 / 62.6 | 45.7 / 49.2 | 31.1 / 33.7 | 23.7 / 27.6 |
| **KV9** | 79.4 / 82.0 | 61.7 / 65.0 | 48.3 / 52.2 | 33.1 / 36.3 | 25.2 / 29.7 |
| **CZ3A1** | 78.5 / 81.0 | 60.0 / 63.1 | 46.6 / 49.9 | 31.6 / 34.1 | 24.1 / 27.8 |
| **USG-90** | 94.3 / 96.0 | 79.7 / 84.1 | 65.2 / 70.8 | 44.4 / 49.2 | 33.8 / 39.2 |
| **PW7A2** | 96.1 / 97.3 | 84.2 / 88.7 | 70.4 / 76.6 | 48.3 / 54.8 | 36.8 / 43.8 |
| **UMG-40** | 96.8 / 97.7 | 87.0 / 91.5 | 73.3 / 80.1 | 50.0 / 57.7 | 37.8 / 45.8 |
| **SL9 auto** | 97.1 / 98.0 | 88.9 / 93.1 | 75.5 / 83.7 | 51.4 / 61.4 | 38.9 / 49.1 |
| **DRS-IAR** | 87.4 / 90.3 | 69.7 / 74.0 | 54.7 / 60.0 | 37.2 / 41.2 | 28.3 / 33.6 |
| **RPKM** | 95.1 / 96.7 | 81.3 / 86.8 | 65.7 / 73.7 | 44.1 / 51.4 | 33.6 / 41.4 |
| **KTS100** | 98.2 / 99.2 | 93.9 / 96.6 | 83.1 / 90.9 | 59.2 / 72.1 | 45.1 / 58.3 |
| **RPK-74M** | 98.0 / 98.9 | 92.6 / 95.9 | 81.2 / 88.9 | 57.7 / 69.3 | 44.0 / 56.2 |
| **L110** | 92.7 / 95.2 | 77.3 / 82.5 | 62.3 / 69.2 | 42.5 / 48.7 | 32.4 / 39.6 |
| **M123K** | 86.5 / 89.4 | 69.2 / 73.2 | 54.8 / 59.8 | 37.4 / 41.5 | 28.4 / 33.8 |
| **M250** | 87.3 / 90.4 | 69.4 / 73.9 | 54.5 / 59.8 | 37.1 / 41.2 | 28.2 / 33.5 |
| **M/60** | 88.7 / 91.9 | 70.7 / 75.9 | 54.9 / 61.0 | 37.0 / 41.8 | 28.0 / 34.0 |
| **M240L** | 83.5 / 86.8 | 64.2 / 68.9 | 49.6 / 54.5 | 33.5 / 37.5 | 25.4 / 30.6 |
| **M121 A2** | 80.4 / 83.7 | 60.5 / 65.0 | 46.6 / 51.0 | 31.5 / 35.1 | 23.9 / 28.7 |
| **Z84M** | 72.0 / 74.3 | 52.9 / 55.6 | 40.4 / 43.1 | 27.4 / 29.5 | 20.7 / 24.2 |
| **VSSM** | 69.6 / 72.1 | 50.6 / 53.5 | 38.8 / 41.5 | 26.6 / 28.7 | 20.2 / 23.7 |

# **Frames to kill**

Read each pair as **stationary / strafing**. The top line gives mean frames to kill at 60 Hz. The bottom line gives the percentage of attempts that killed. At 40 m the B36A4 averages 31.8 frames standing still and 36.0 strafing. Its kill rate drops from 93% to 89%. Each row uses the first build listed.

## **Assault rifles**

| Still / Strafe | 10 m | 20 m | 30 m | 40 m | 60 m | 75 m |
| :---- | :---: | :---: | :---: | :---: | :---: | :---: |
| **B36A4** | **15.2 / 15.2** 100% / 100% | **16.1 / 16.5** 100% / 100% | **24.8 / 27.6** 99% / 98% | **31.8 / 36.0** 93% / 89% | **43.5 / 47.4** 57% / 43% | **47.6 / 51.2** 29% / 21% |
| **EF88** | **16.3 / 16.3** 100% / 100% | **17.3 / 17.6** 100% / 100% | **25.1 / 27.8** 99% / 98% | **31.1 / 35.8** 96% / 93% | **44.6 / 49.9** 71% / 54% | **50.5 / 55.1** 41% / 28% |
| **L85A3** | **17.1 / 17.1** 100% / 100% | **17.8 / 18.0** 100% / 100% | **24.4 / 26.8** 100% / 99% | **28.8 / 33.5** 98% / 96% | **41.7 / 48.7** 85% / 67% | **49.1 / 55.2** 60% / 39% |
| **SOR-556** | **19.0 / 19.0** 100% / 100% | **19.7 / 19.7** 100% / 100% | **26.1 / 27.1** 100% / 100% | **27.6 / 31.1** 100% / 99% | **34.7 / 45.9** 96% / 87% | **43.0 / 56.0** 89% / 64% |
| **Mk 24** | **17.3 / 17.3** 100% / 100% | **18.7 / 19.0** 100% / 100% | **22.7 / 24.0** 99% / 99% | **29.3 / 31.6** 96% / 94% | **43.0 / 45.6** 74% / 66% | **49.7 / 51.5** 50% / 41% |
| **AK4D** | **14.0 / 14.0** 100% / 100% | **14.8 / 15.0** 100% / 100% | **25.5 / 28.7** 99% / 98% | **31.8 / 38.3** 96% / 94% | **48.6 / 56.6** 81% / 65% | **57.5 / 64.1** 58% / 40% |
| **TR-7** | **11.3 / 11.4** 100% / 100% | **15.3 / 16.1** 98% / 98% | **34.0 / 37.3** 85% / 79% | **42.2 / 44.8** 58% / 49% | **50.3 / 52.1** 20% / 14% | **53.9 / 55.5** 9% / 6% |
| **M433** | **13.6 / 13.6** 100% / 100% | **16.0 / 16.9** 100% / 99% | **29.9 / 33.1** 92% / 88% | **37.5 / 40.9** 74% / 60% | **46.5 / 48.7** 27% / 17% | **50.3 / 52.0** 11% / 6% |
| **VCR-2** | **12.6 / 12.7** 100% / 100% | **15.8 / 16.8** 99% / 99% | **29.9 / 32.7** 89% / 83% | **36.6 / 39.3** 65% / 52% | **44.1 / 45.7** 20% / 12% | **47.3 / 48.5** 8% / 4% |
| **KORD 6P67** | **16.4 / 16.4** 100% / 100% | **17.6 / 18.0** 100% / 100% | **24.5 / 26.9** 98% / 97% | **30.1 / 33.6** 93% / 88% | **39.3 / 42.8** 59% / 40% | **43.1 / 46.8** 31% / 17% |
| **M16 burst** | **16.1 / 16.1** 100% / 100% | **17.0 / 17.4** 100% / 100% | **25.1 / 27.4** 97% / 97% | **30.5 / 35.2** 93% / 92% | **45.9 / 50.3** 71% / 60% | **53.0 / 56.3** 38% / 31% |
| **M16 auto** | **14.4 / 14.5** 100% / 100% | **16.1 / 17.4** 100% / 99% | **28.5 / 33.1** 93% / 90% | **36.9 / 42.2** 79% / 66% | **47.0 / 51.2** 27% / 19% | **50.7 / 54.8** 9% / 6% |
| **NVO-228E** | **16.9 / 16.9** 100% / 100% | **18.1 / 18.5** 100% / 100% | **27.6 / 30.4** 98% / 97% | **33.8 / 40.0** 94% / 90% | **48.8 / 55.5** 72% / 49% | **56.7 / 61.6** 44% / 24% |

## **Carbines**

| Still / Strafe | 10 m | 20 m | 30 m | 40 m | 60 m | 75 m |
| :---- | :---: | :---: | :---: | :---: | :---: | :---: |
| **M4A1** | **16.2 / 16.3** 100% / 100% | **18.5 / 19.7** 100% / 99% | **32.5 / 34.8** 89% / 83% | **38.9 / 41.1** 59% / 46% | **45.1 / 47.2** 15% / 9% | **48.0 / 49.9** 5% / 3% |
| **BROD 3** | **17.6 / 17.6** 100% / 100% | **19.1 / 20.0** 100% / 100% | **31.7 / 34.7** 94% / 90% | **39.4 / 42.3** 74% / 60% | **47.3 / 50.1** 25% / 15% | **50.8 / 53.5** 9% / 5% |
| **QBZ-192** | **18.7 / 18.7** 100% / 100% | **19.8 / 20.1** 100% / 100% | **28.0 / 29.3** 96% / 95% | **35.4 / 39.2** 88% / 83% | **44.4 / 49.1** 45% / 31% | **48.0 / 52.7** 19% / 12% |
| **GRT burst** | **19.4 / 19.4** 100% / 100% | **20.6 / 21.0** 100% / 100% | **29.0 / 31.9** 94% / 95% | **36.7 / 40.4** 89% / 88% | **47.2 / 52.5** 51% / 39% | **50.0 / 57.2** 17% / 14% |
| **GRT auto** | **17.3 / 17.3** 100% / 100% | **18.7 / 19.5** 100% / 100% | **30.7 / 33.8** 95% / 91% | **38.2 / 41.3** 76% / 62% | **45.9 / 48.8** 28% / 16% | **49.2 / 51.7** 11% / 5% |
| **M277** | **15.4 / 15.4** 100% / 100% | **17.7 / 18.6** 100% / 99% | **23.8 / 26.1** 96% / 95% | **31.8 / 35.0** 87% / 83% | **43.6 / 46.4** 46% / 41% | **49.0 / 50.8** 22% / 20% |
| **M417 A2** | **17.0 / 17.0** 100% / 100% | **18.4 / 18.9** 100% / 100% | **29.4 / 32.4** 95% / 94% | **37.9 / 43.1** 88% / 82% | **52.4 / 56.7** 46% / 34% | **57.9 / 62.0** 19% / 14% |
| **SOR-300SC** | **18.6 / 18.6** 100% / 100% | **19.8 / 19.9** 100% / 100% | **28.4 / 30.2** 99% / 98% | **39.8 / 45.2** 95% / 93% | **53.9 / 61.9** 74% / 53% | **61.2 / 68.7** 44% / 24% |
| **SG 553R** | **15.8 / 15.8** 100% / 100% | **17.8 / 18.6** 100% / 100% | **30.8 / 34.4** 96% / 94% | **48.8 / 52.7** 72% / 56% | **59.5 / 61.7** 22% / 12% | **63.9 / 65.2** 8% / 3% |
| **NSW4** | **16.9 / 17.0** 100% / 100% | **18.2 / 18.6** 100% / 100% | **28.2 / 30.9** 96% / 95% | **44.2 / 48.6** 87% / 81% | **56.0 / 60.1** 40% / 28% | **60.2 / 64.1** 15% / 10% |
| **AK-205** | **24.9 / 24.9** 100% / 100% | **25.8 / 25.8** 100% / 100% | **31.2 / 31.3** 100% / 100% | **32.6 / 33.3** 99% / 99% | **36.0 / 38.0** 91% / 92% | **38.0 / 43.9** 90% / 85% |

# **SMGs**

| Still / Strafe | 10 m | 20 m | 30 m | 40 m | 60 m | 75 m |
| :---- | :---: | :---: | :---: | :---: | :---: | :---: |
| **SGX** | **18.9 / 18.9** 100% / 100% | **21.8 / 22.5** 100% / 99% | **33.0 / 35.9** 96% / 93% | **47.6 / 50.4** 71% / 55% | **57.3 / 59.7** 20% / 10% | **62.8 / 65.0** 6% / 3% |
| **PW5A3** | **19.2 / 19.2** 100% / 100% | **20.8 / 21.0** 100% / 100% | **28.7 / 30.9** 99% / 98% | **40.7 / 44.6** 93% / 88% | **51.9 / 55.8** 55% / 36% | **56.4 / 60.7** 25% / 14% |
| **PP-19** | **20.4 / 20.4** 100% / 100% | **21.8 / 21.8** 100% / 100% | **28.8 / 30.2** 100% / 99% | **37.6 / 41.6** 96% / 94% | **47.8 / 55.2** 79% / 55% | **53.6 / 60.9** 51% / 24% |
| **SCW-10** | **14.3 / 14.3** 100% / 100% | **16.5 / 17.5** 100% / 99% | **30.2 / 33.6** 93% / 88% | **46.4 / 49.3** 54% / 39% | **58.7 / 59.7** 4% / 2% | **62.2 / 62.3** 1% / \<1% |
| **RSPR** | **15.6 / 15.6** 100% / 100% | **17.7 / 18.6** 100% / 99% | **32.1 / 35.4** 93% / 90% | **50.1 / 52.9** 58% / 44% | **58.8 / 60.4** 12% / 8% | **62.2 / 63.4** 4% / 2% |
| **KV9** | **14.4 / 14.5** 100% / 100% | **17.7 / 18.6** 99% / 99% | **29.3 / 31.7** 88% / 82% | **39.4 / 41.3** 43% / 28% | **45.6 / 46.5** 7% / 3% | **48.8 / 50.0** 2% / 1% |
| **CZ3A1** | **15.9 / 16.0** 100% / 100% | **19.9 / 20.9** 99% / 98% | **32.8 / 35.1** 85% / 80% | **43.8 / 45.5** 40% / 27% | **50.4 / 51.2** 6% / 3% | **54.2 / 54.8** 1% / 1% |
| **USG-90** | **20.3 / 20.3** 100% / 100% | **21.7 / 22.0** 100% / 100% | **29.4 / 31.6** 96% / 95% | **35.8 / 38.6** 89% / 85% | **44.7 / 47.9** 51% / 35% | **48.9 / 52.2** 22% / 12% |
| **PW7A2** | **19.3 / 19.3** 100% / 100% | **20.5 / 20.6** 100% / 100% | **25.9 / 27.9** 99% / 99% | **30.7 / 33.7** 95% / 93% | **39.5 / 43.1** 68% / 50% | **43.0 / 47.0** 38% / 22% |
| **UMG-40** | **22.6 / 22.6** 100% / 100% | **23.7 / 23.7** 100% / 100% | **31.0 / 32.1** 100% / 99% | **34.2 / 38.1** 96% / 96% | **45.7 / 52.7** 87% / 76% | **53.5 / 60.3** 67% / 46% |
| **SL9 burst** | **22.2 / 22.2** 100% / 100% | **23.5 / 23.5** 100% / 100% | **29.5 / 29.7** 100% / 100% | **37.1 / 37.6** 98% / 98% | **40.1 / 41.7** 91% / 91% | **41.3 / 47.0** 90% / 90% |
| **SL9 auto** | **21.3 / 21.3** 100% / 100% | **22.3 / 22.3** 100% / 100% | **28.9 / 30.1** 100% / 99% | **36.3 / 40.4** 99% / 96% | **44.4 / 54.7** 91% / 65% | **51.3 / 61.2** 70% / 32% |

## **LMGs on Support**

| Still / Strafe | 10 m | 20 m | 30 m | 40 m | 60 m | 75 m |
| :---- | :---: | :---: | :---: | :---: | :---: | :---: |
| **DRS-IAR** | **14.3 / 14.3** 100% / 100% | **15.2 / 15.6** 100% / 100% | **23.9 / 26.4** 97% / 96% | **29.7 / 34.3** 92% / 87% | **41.5 / 46.1** 61% / 42% | **47.0 / 50.5** 33% / 20% |
| **RPKM** | **19.6 / 19.6** 100% / 100% | **20.4 / 20.5** 100% / 100% | **27.4 / 27.8** 100% / 100% | **30.3 / 32.3** 99% / 99% | **41.6 / 46.7** 94% / 89% | **51.5 / 56.8** 81% / 68% |
| **KTS100** | **20.9 / 20.9** 100% / 100% | **21.5 / 21.5** 100% / 100% | **28.5 / 28.5** 100% / 100% | **29.2 / 29.6** 100% / 100% | **32.1 / 34.6** 100% / 99% | **36.0 / 40.7** 98% / 96% |
| **RPK-74M** | **20.6 / 20.6** 100% / 100% | **21.2 / 21.2** 100% / 100% | **27.1 / 27.3** 100% / 100% | **28.2 / 29.0** 100% / 100% | **32.6 / 35.1** 96% / 95% | **37.3 / 41.9** 92% / 88% |
| **L110** | **15.2 / 15.2** 100% / 100% | **15.9 / 16.1** 100% / 100% | **22.9 / 25.0** 99% / 98% | **26.3 / 31.3** 97% / 94% | **37.0 / 45.8** 86% / 64% | **44.5 / 51.9** 66% / 35% |
| **M123K** | **13.3 / 13.4** 100% / 100% | **14.6 / 15.0** 100% / 100% | **23.8 / 26.5** 98% / 97% | **29.8 / 34.2** 93% / 88% | **41.0 / 45.1** 64% / 44% | **46.3 / 49.4** 37% / 20% |
| **M250** | **16.1 / 16.1** 100% / 100% | **17.1 / 17.7** 100% / 100% | **19.9 / 22.1** 99% / 98% | **24.7 / 29.1** 97% / 94% | **36.9 / 43.6** 83% / 68% | **44.6 / 49.9** 62% / 43% |
| **M/60** | **14.0 / 14.0** 100% / 100% | **14.8 / 14.9** 100% / 100% | **24.5 / 27.6** 100% / 99% | **29.5 / 36.3** 98% / 96% | **45.0 / 55.8** 88% / 72% | **55.4 / 63.9** 71% / 47% |
| **M240L** | **12.8 / 12.8** 100% / 100% | **14.1 / 14.7** 100% / 100% | **23.5 / 26.9** 99% / 97% | **29.9 / 36.9** 96% / 91% | **45.4 / 52.8** 74% / 55% | **53.1 / 59.2** 50% / 31% |
| **M121 A2** | **11.9 / 11.9** 100% / 100% | **13.3 / 13.9** 100% / 100% | **23.0 / 26.4** 98% / 96% | **30.0 / 36.5** 93% / 87% | **44.2 / 50.2** 65% / 47% | **50.7 / 55.7** 40% / 25% |
| **Z84M** | **11.2 / 11.3** 100% / 100% | **14.5 / 15.2** 100% / 99% | **29.9 / 32.7** 95% / 93% | **39.0 / 42.0** 83% / 76% | **50.3 / 52.3** 43% / 32% | **54.9 / 56.4** 23% / 15% |

All rows use ADS fire, including the SGX and the suppressed Z84M. The 15-shot test gives the belt guns no credit for capacity or time between reloads.

# **DMRs**

| Still / Strafe | 10 m | 20 m | 30 m | 40 m | 60 m | 75 m |
| :---- | :---: | :---: | :---: | :---: | :---: | :---: |
| **LMR27** | **24.0 / 24.0** 100% / 100% | **24.8 / 24.8** 100% / 100% | **25.6 / 26.0** 100% / 100% | **26.5 / 27.8** 100% / 99% | **28.9 / 33.7** 91% / 93% | **33.5 / 40.7** 90% / 89% |
| **GRT-CPS** | **28.8 / 28.8** 100% / 100% | **29.6 / 29.6** 100% / 100% | **31.5 / 31.9** 100% / 100% | **32.4 / 34.4** 100% / 100% | **35.1 / 38.3** 91% / 96% | **35.5 / 42.6** 90% / 93% |
| **SVK-8.6** | **24.9 / 24.9** 100% / 100% | **25.8 / 25.8** 100% / 100% | **26.8 / 27.1** 100% / 100% | **27.8 / 29.8** 100% / 100% | **31.4 / 37.0** 98% / 98% | **32.4 / 42.8** 94% / 96% |
| **VSSM auto** | **15.1 / 15.2** 100% / 100% | **19.7 / 21.4** 99% / 99% | **34.8 / 38.8** 89% / 79% | **45.9 / 49.5** 57% / 36% | **54.7 / 56.7** 16% / 7% | **58.6 / 60.8** 6% / 2% |
| **M39 EMR** | **27.4 / 27.4** 100% / 100% | **28.2 / 28.5** 100% / 100% | **29.7 / 30.3** 95% / 96% | **32.9 / 32.5** 90% / 92% | **31.2 / 46.5** 90% / 90% | **25.3 / 65.5** 61% / 78% |
| **SVDM** | **23.4 / 23.4** 100% / 100% | **24.1 / 24.9** 100% / 100% | **25.5 / 28.1** 94% / 96% | **30.8 / 34.3** 90% / 92% | **38.3 / 47.8** 81% / 76% | **23.2 / 53.3** 37% / 50% |
| **Mk 1 Mod 0** | **27.6 / 27.6** 100% / 100% | **28.7 / 28.9** 100% / 100% | **30.5 / 31.7** 99% / 99% | **32.2 / 35.3** 91% / 96% | **43.2 / 49.0** 90% / 90% | **48.2 / 60.6** 87% / 80% |

## **Test conditions**

Same convention as kht’s BFV charts. I stop after 15 shots or one magazine, whichever comes first. I report time on the kills and the percentage of attempts that kill. Frequency is rounded to a whole percent. The first shot is frame zero. Travel time is included. ADS and sprint-out are separate.

I ran 100,000 attempts per build and distance standing still and another 100,000 strafing throughout. The target stands still, fully exposed at 100 HP. The reticle starts on the chest 90% of the time and on the head 10%. The 50/50 split in the writeups is an example. I don’t have DICE movement data.

Full auto is held down, bursts are buffered and semis are fired at the cap. I use the PC recoil values, compensate for 80% of vertical recoil and half the predictable sideways drift, and leave the random sideways component intact. Every 10 ms the model corrects 3% of the horizontal error it saw 160 ms ago. There’s no correction for random spread.

For a custom split, weight the kill rates by attempts and the times by successful kills. I use the same random draws for both stances. The silhouette is approximate. The model omits tracking, sway, cover, reloads, aim assist and network delay.

Game data, spread, recoil recovery and projectile values from [BF6 Weapon Analyzer](https://github.com/raymdl/BF6-Weapon-Analyzer/tree/2a6aaa7e019affca1fbd48474743623638e49c27). The [patch record](https://github.com/raymdl/BF6-Weapon-Analyzer/blob/2a6aaa7e019affca1fbd48474743623638e49c27/data/provenance/live-baseline.json) covers 2.1.3.0 and hotfixes through December 8, 2026\.

# **ARs**

I’d use the **B36A4** for general play, the **TR-7** inside 15 m and the **SOR-556** for longer ranges. All three ADS in 250 ms. Unless specified, kill rates are simulated over 15 shots or one mag, whichever comes first. See the FTK tables tab for test conditions.

*Builds include a 10-point optic. Unless noted, half the attempts are stationary and half are strafing.*

**B36A4**			720 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Slim Handstop / Violet / Synthetic Tip / 30 rd

The fastest of the four 26.05 damage ARs that take ST. Three headshots kill through 75 m. More importantly, through 21 m you can hit two heads and a chest and still kill in three. I wouldn’t give that up for more recoil reduction.

**EF88**				675 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Cryo / Violet / Synthetic Tip / 30 rd / Mag Catch

At 40 m Cryo beats Light Extended for kills in eight shots whether you stand still (86% vs 77%) or strafe (73% vs 69%). Light Extended gets you 905 m/s instead of 724 and 0.13° moving spread. I’d take Cryo and put the five points in Mag Catch.

**L85A3**			635 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Slim Handstop / Violet / Synthetic Tip / 30 rd

At 60 m the L85 kills in 15 rounds 76% of the time against 62% for the AUG and 50% for the B36. At 20 m it’s 26 ms slower than the B36. I’d take it over either for sustained fire at range.

**SOR-556 Mk2**		568 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Slim Handstop / Violet / Synthetic Tip / 30 rd

I’d happily magdump this at 60 m. With the 30 I get 92% in 15 shots. The 20 gives you 200 ms ADS and 0.13° moving spread. Strafing at 60 m, that takes you from 61% to 81% by shot eight. For single fire, run Extended, the 20 and Match Trigger, and drop the handstop. At 400 RPM that averages 669 ms at 75 m against 808 ms on the 30-round auto.

**Mk 24**				635 RPM		250 ms ADS		0.13° moving spread

Hybrid Suppressor L / Light / Alloy Vertical / Violet / Hollow Point / 20 rd

Same ROF as the L85, but the Mk 24 keeps its 4BTK through 75 m. HP gives it a 1.8× headshot multiplier. I’d keep Alloy and Violet over Rubberized alone. At 40 m Rubberized wins standing still, 88% to 86% in eight shots. Strafing, Alloy wins 81% to 74%. Alloy pulls ahead once you strafe in 23% of attempts.

**AK4D**				514 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Slim Handstop / Violet / Hollow Point / 20 rd

3BTK through 21 m like the TR-7, with considerably less difficulty landing the third shot. With HP two headshots kill through 21 m and two heads and a chest kill through 75 m. I’d use this if you can live with 20 rounds.

**TR-7**				720 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Rubberized Vertical / Standard / 20 rd

3BTK at 720 RPM through 21 m. At 15 m it averages 218 ms against 240 for the AK4D. By 20 m the AK4D is already quicker, 248 ms against 262, because it lands the third shot more consistently.

**M433**				831 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Rubberized Vertical / Standard / 30 rd

At 30 m Stippled wins if you stand still. Rubberized takes the lead at 31% strafing and Alloy at 47%, going by kills in eight shots. At 50% strafing I get 63.8% with Alloy and 63.6% with Rubberized. I’d use either.

M433 at 30 m. Kills by shot eight with Hybrid Suppressor L, Standard ammo and 30 rounds.

| M433, 250 ms ADS | Moving | Still, by 8 | Strafe, by 8 |
| :---- | :---: | :---: | :---: |
| Extended, Stippled Stubby, Violet | 0.32° | 73.1% | 50.2% |
| Light, Rubberized Vertical | 0.22° | 69.9% | 57.4% |
| Light, Alloy Vertical, Violet | 0.13° | 66.4% | 61.3% |

**VCR-2**			900 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Rubberized Vertical / Standard / 30 rd

Same build and damage model as the M433. The extra 69 RPM save 17 ms on a four-shot kill. At 40 m the VCR kills in 15 rounds 58% of the time against 67% for the M433. I prefer the M433.

**KORD 6P67**			900 RPM		250 ms ADS		0.22° moving spread

Standard Suppressor / Cryo / Alloy Vertical / Violet / Hollow Point / 30 rd

With two headshots, HP gets you a 4BTK through 21 m and a 5BTK through 75 m. Heavy and Ribbed Stubby give identical results to Cryo and Alloy Vertical on this gun. Pick whichever viewmodel you prefer.

**M16A4, burst**		771 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 30 rd

With the next burst buffered, the fourth shot comes 33 ms later than it does on full auto. At 40 m burst kills in 15 shots 93% of the time against 72% for auto.

**M16A4, full auto**		771 RPM		250 ms ADS		0.32° moving spread

Hybrid Suppressor L / Cryo / Lightweight / 30 rd / Full Auto

I wouldn’t bother. You’re spending 25 points to save 8 ms at 20 m. At 40 m the burst M16 kills in eight shots 77% of the time against 40% for full auto. If you want a 771 RPM automatic with the same damage model, play Support and use the DRS.

**NVO-228E**			655 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Cryo / Alloy Vertical / Violet / Standard / 30 rd

Same damage and ROF as the M417. The 30-round mag is the reason to use the NVO. The 20 gets you 200 ms ADS and 0.13° moving spread. Strafing at 40 m it kills in eight shots 76% of the time against 65% with the 30\. I’d still take the TR-7 for the 3BTK out to 21 m instead of 9\.

# **Carbines**

I’ve kept these at **200 ms ADS**. The most useful distinction between the 4BTK carbines is what happens after 9 m. The M4, BROD, QBZ and GRT drop to 21.56 damage. The M277 keeps its 26.05 through 75 m.

*Builds include a 10-point optic. Unless noted, half the attempts are stationary and half are strafing.*

**M4A1**				900 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Alloy Vertical / Hollow Point / 30 rd

From 10–21 m HP gives you a three-headshot kill. One head and three chests still only do 98.53 damage. Two heads and two chests already kill with Standard ammo. I’d take HP if you start on the head regularly and Violet if you generally aim center mass.

**BROD 3**			831 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Alloy Vertical / Hollow Point / 30 rd

69 RPM slower than the M4. The recoil magnitude is similar, but you get less horizontal variation. At 40 m the BROD kills in 15 rounds 67% of the time against 53% for the M4.

## **M4A1/BROD with HP or Violet**

Keep Alloy Vertical and Light. Replacing HP with Standard ammo and Violet takes moving spread from 0.22° to 0.13°. Here’s how often each setup kills by shots three and five at 20 m while strafing on the M4A1.

| 20 m, M4A1 | By shot 3 | By shot 5 | Mean time |
| :---- | :---: | :---: | :---: |
| Standard \+ Violet, chest start | 0.0% | 81.2% | 323 ms |
| HP, chest start | 0.0% | 73.9% | 332 ms |
| Standard \+ Violet, head start | 0.0% | 36.3% | 438 ms |
| HP, head start | 42.5% | 68.6% | 296 ms |

**QBZ-192**			771 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Cryo / Violet / Synthetic Tip / 30 rd

From 10–21 m both HP and ST kill in three headshots. One head and three chests do 103.49 with ST and 98.53 with HP. Drop Alloy and swap Basic for Cryo to fit ST. At 40 m both builds kill in eight shots about 65% of the time standing still. Strafing, ST wins 49% to 41%.     

**GRT-BC, burst**		831 RPM		200 ms ADS		0.22° moving spread

Standard Suppressor / Light / Alloy Vertical / Hollow Point / 30 rd / Burst Mode

Three headshots kill in one burst from 10–21 m. At 20 m starting on the head, I get 57% one-burst kills strafing against 44% with Long, Extended and Folding Stubby. Standing still it’s 81% against 86%. If six full bursts are enough, keep Standard Suppressor and HP and run Extended, 6H64 Vertical, Violet and the 20\. At 40 m that gets 76.4% by shot eight against 61.5% with the 30\.

**GRT-BC, full auto**		831 RPM		200 ms ADS		0.22° moving spread

Long Suppressor / Extended / Ribbed Stubby / Violet / Hollow Point / 30 rd

At 20 m full auto averages 318 ms against 347 for burst. At 40 m burst kills in 15 shots 89% of the time against 69% for auto. For 704 m/s on burst, use this build with Standard ammo and Burst Mode. You lose the three-headshot kill at 10–21 m.

**M277**				720 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 20 rd

The best damage model of the 4BTK carbines. At 30 m the M277 averages 416 ms, the M4 560 ms. Heavy Extended and Ribbed Stubby also beat Light and Rubberized Vertical at 40 m. Main drawbacks are the 20-round mag and 200 ms sprint-out.

**M417 A2**			655 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Cryo / Alloy Vertical / Violet / Standard / 20 rd

HP does very little in the 10–21 m range. Two heads and an arm with Standard ammo already do 100.027 damage. Switching from Basic and Rubberized to Cryo and Alloy raises the 40 m kill rate from 78% to 85%.

**SOR-300SC**			600 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Cryo / Violet / Hollow Point / 30 rd / Rail Cover

One of the better uses of HP. Two heads and a chest do 98.99 damage with Standard ammo and 107.85 with HP from 10–21 m. I’d use it over the SG 553R if I expected to do much shooting past that. It also has a 133 ms sprint-out.

**SG 553R**			720 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Rubberized Vertical / Standard / 30 rd

Same chest damage as the SOR, 120 RPM faster, substantially worse past 30 m. Keep Rubberized. The extra moving accuracy you could get with Violet doesn’t do much for a gun this inaccurate at range.

**NSW4**				655 RPM		200 ms ADS		0.22° moving spread

Standard Suppressor / Heavy / Ribbed Stubby / Violet / Supersonic / 30 rd

Two heads and a chest kill at 10–21 m with Supersonic. Strafing at 40 m, Standard and Ribbed Stubby get 39% by shot eight against 33% with Hybrid L and Folding Stubby. Standing still it’s 55% against 65%. Cryo and Alloy Vertical give the same stats as Heavy and Ribbed Stubby here. For 0.13° at 200 ms ADS, use Hybrid L, Heavy, Alloy Vertical, Violet, Supersonic and the regular 20\.

**AK-205**			720 RPM		200 ms ADS		0.13° moving spread

Lightened Suppressor / Light / Violet / Synthetic Tip / 30 rd

By far the most accurate of these at range, with correspondingly awful close-range damage. Three headshots with ST only do 95.8 damage at 10–21 m. One head and four chests kill, and four headshots kill through 75 m. As a result I’d run ST even if all I did was shoot people in the chest and occasionally hit the head by accident.

M4A1 against AK-205. Mean time on kills and chance of killing in 15 shots. At 25 m the M4 is still faster. At 30 m the AK is both faster and more reliable.

| Mean ms / kill % | 20 m | 25 m | 30 m | 40 m |
| :---- | :---: | :---: | :---: | :---: |
| M4A1 | 319 / 99.5% | 488 / 94.4% | 560 / 85.7% | 664 / 52.6% |
| AK-205 | 429 / 100.0% | 512 / 100.0% | 521 / 100.0% | 549 / 99.2% |

# **SMGs**

I’d been putting a CQB Suppressor on practically every SMG. Take it off the PW5 and PP-19 and you can have Synthetic Tip, 120 mW Blue and 0.76° moving hipfire on the same gun. I’d keep the suppressor on the PW7, UMG and burst SL9.

*All builds include a 10-point optic and ADS in 167 ms. Hipfire figures are on Engineer. Unless specified, half the attempts are stationary and half are strafing.*

**SGX**				831 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Short / 120 mW Blue / Flashlight / Hollow Point / 30 rd / Rail Cover

I’d hipfire this one. Short and Rail Cover give you 0.595° moving hipfire and 83 ms sprint-out. Hipfiring on the move at 20 m, I get 81.6% by shot eight against 68.1% with Extended, Slim Angled and Standard ammo.

**Suppressed**   CQB Suppressor / Short / 50 mW Green / Flashlight / Standard / 30 rd / Rail Cover

**PW5A3**			771 RPM		167 ms ADS		0.22° moving spreadW

Flash Hider / Cryo / 120 mW Blue / Synthetic Tip / 30 rd / Mag Catch

Three headshots at 10–21 m do 111.62 damage with Synthetic Tip and 97.36 with HP. At 20 m I get 348 ms against 362 suppressed. On either this or the PP-19, swapping Cryo and Mag Catch for Extended and Slim Angled saves about 10 ms at 20 m.

**Suppressed**   CQB Suppressor / Basic / 120 mW Blue / Hollow Point / 30 rd

**PP-19**				720 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Cryo / 120 mW Blue / Synthetic Tip / 30 rd / Mag Catch

I’d give up the 51 RPM for the PP-19 at 40 m. Strafing, I get the kill by shot eight 64.5% of the time against 40.5% with the PW5. With Extended and Slim Angled it’s 54% and 32%. On either suppressed build you can swap Basic and HP for Cryo and Standard ammo.

**Suppressed**   CQB Suppressor / Basic / 120 mW Blue / Hollow Point / 30 rd

## **PP-19, 30 rounds or 20 Fast?**

20 Fast costs the same as the 30\. ADS strafe speed goes from 0.745× to 1.00×, moving spread from 0.22° to 0.13° and sprint-out from 100 to 83 ms. Hipfire stays at 0.76°.

Strafing throughout. Percentages count all attempts. Mean time is for kills within 15 shots.

| PP-19 | By shot 8 | By shot 15 | Mean time |
| :---- | :---: | :---: | :---: |
| 30 m, 30 rd | 96.5% | 98.8% | 503 ms |
| 30 m, 20 Fast | 98.2% | 99.4% | 488 ms |
| 40 m, 30 rd | 64.5% | 94.4% | 694 ms |
| 40 m, 20 Fast | 77.4% | 95.9% | 653 ms |

I’d keep the 30 for general play. At 30 m I doubt I’d notice the difference in accuracy. If I’m using the PP-19 as a carbine I’d take 20 Fast.

**SCW-10**			800 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Extended / Slim Angled / 120 mW Blue / Flashlight / Standard / 15 rd / Mag Catch

3BTK through 9 m at 800 RPM. The 20-round mag doubles sprint-out from 100 to 200 ms. I’d keep the 15 and take Mag Catch. At 20 m I get 283 ms against 298 suppressed.

**Suppressed**   CQB Suppressor / Light / 50 mW Green / Flashlight / Standard / 15 rd

**RSPR**				720 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Extended / Slim Angled / 120 mW Blue / Flashlight / Standard / 20 rd / Rail Cover

Same 3BTK range and 0.76° moving hipfire as the SCW. You give up 80 RPM for five more rounds, 566 m/s instead of 498 and an 83 ms sprint-out.

**Suppressed**   CQB Suppressor / Light / 50 mW Green / Flashlight / Standard / 20 rd

**KV9**				1,080 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Extended / Slim Angled / 120 mW Blue / Flashlight / Standard / 17 rd

The 17-round mag lasts less than a second. I’d still take it over the 23, which doubles sprint-out from 100 to 200 ms. This one comes to 95 points.

**Suppressed**   CQB Suppressor / Light / 50 mW Green / Flashlight / Standard / 17 rd

**CZ3A1**			982 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Extended / Slim Angled / 120 mW Blue / Flashlight / Standard / 30 rd / Mag Catch

At 20 m I’d take the KV9, 302 ms to 340\. If there are two of them I’d take the CZ.

**Suppressed**   CQB Suppressor / Light / 50 mW Green / Flashlight / Standard / 30 rd

**USG-90**			900 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Cryo / 120 mW Blue / Flashlight / Hollow Point / 50 rd

5BTK even at point blank. I’d take Flash Hider and Flashlight over Flash Comp. Hipfiring on the move at 15 m I get the kill by shot eight 93.5% of the time against 89.4% with Flash Comp. At 30 m ADSed it’s 78.0% against 79.5%.

**Suppressed**   CQB Suppressor / Light / 120 mW Blue / Standard / 50 rd

**PW7A2**			947 RPM		167 ms ADS		0.22° moving spread

Long Suppressor / Heavy / Slim Angled / Violet / Synthetic Tip / 30 rd

Six chest hits even at point blank, but four headshots kill through 75 m with ST. Heavy and Slim Angled keep the 100 ms sprint-out. Strafing at 40 m I get 53% by shot eight against 47% with Basic and Alloy. I’d use it as a carbine. Moving hipfire starts at 2.255°.  
**Unsuppressed**   Flash Hider / Cryo / Alloy Vertical / Violet / Synthetic Tip / 30 rd / Mag Catch

**UMG-40**			635 RPM		167 ms ADS		0.22° moving spread

Standard Suppressor / Heavy Extended / Slim Angled / Violet / Synthetic Tip / 25 rd

At 60 m the UMG kills in 15 shots 82% of the time against 59% for the PW7. Heavy Extended keeps 584 m/s and averages 816 ms against 844 with Heavy. Sprint-out goes from 100 to 133 ms. If I only correct sideways drift after I see it, I’d take Long Suppressor and Extended. At 60 m that wins 59% to 50%.  
**Unsuppressed**   Flash Comp / Heavy Extended / Slim Angled / Violet / Synthetic Tip / 25 rd

**SL9, burst**			771 RPM		167 ms ADS		0.13° moving spread

Long Suppressor / Light / Violet / Synthetic Tip / 30 rd / Burst Mode

I’d use burst for the same reason I’d use the PW7 or UMG. Even buffering every pair, moving spread resets to 0.13° between bursts in the sim. Strafing at 60 m I get 81.7% by shot eight against 21.9% on auto. The Flash Hider build still gets 80.7% and cuts moving hipfire spread from 2.255° to 0.98°.

**Unsuppressed**   Flash Hider / Light / 50 mW Blue / Synthetic Tip / 30 rd / Burst Mode

**SL9, full auto**		675 RPM		167 ms ADS		0.22° moving spread

Flash Hider / Extended / Factory Angled / 120 mW Blue / Synthetic Tip / 30 rd

I’d run the auto build more as a traditional SMG. Extended and Factory Angled give you 608 m/s, 0.76° moving hipfire and 100 ms sprint-out. Swap both for Light and Mag Catch if you strafe at range. At 40 m on the move I get 86.4% by shot eight with Light, 81.9% with Cryo and 75.7% with Extended.

**Suppressed**   CQB Suppressor / Basic / 50 mW Green / Synthetic Tip / 30 rd / Mag Catch

# **LMGs**

ADS times below are on **Support**. Of the machine rifles I’d use the DRS for 0–30 m, the RPK-74M for general play and the KTS if I was regularly taking fights at 50 m or more.

*Builds include a 10-point optic. Unless noted, half the attempts are stationary and half are strafing.*

**DRS-IAR**			771 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 30 rd

The closest thing to a 771 RPM assault rifle on Support. 300 ms base ADS, 250 on Support. Its 4BTK ends at 21 m. I’d keep Standard ammo and the Ribbed Stubby as long as Synthetic Tip is unavailable.

**RPKM**				554 RPM		250 ms ADS		0.13° moving spread

Hybrid Suppressor L / Heavy Extended / Violet / Synthetic Tip / 30 rd / Aftermarket Buffer

3BTK through 9 m. The more useful result is that ST lets you kill in three headshots through 75 m. It has the same ADS movement speed as the 30-round RPK-74M. The spare five points go to Aftermarket Buffer.

**KTS100 MK8**		514 RPM		200 ms ADS		0.13° moving spread

Hybrid Suppressor L / Heavy Extended / Slim Handstop / Violet / Synthetic Tip / 45 rd

I used to run Long Suppressor and Alloy Vertical. Hybrid Suppressor L and Slim Handstop keep the 45, ST, 0.13° moving spread and 1,010 m/s. Recoil goes from 0.452° to 0.487°. At 40 m the difference is under 1 ms. This one takes 250 ms to ADS before Support and 200 after.

**RPK-74M**			686 RPM		250 ms ADS		0.13° moving spread

Long Suppressor / Heavy Extended / Alloy Vertical / Violet / Synthetic Tip / 30 rd

Keep Heavy Extended and swap Alloy Vertical for Folding Stubby to fit the 45-round mag. Same recoil, same 1,010 m/s and same 250 ms ADS. The 30 has 0.13° moving spread against 0.32° and strafes 25% faster.

## **RPK-74M, 30 or 45 rounds?**

40 m, full auto. Mean time on kills and percentage of all attempts that kill by shot eight. Mixed aim starts 90% on the chest and 10% on the head.

| 40 m, full auto | 45 rounds | By 8 | 30 rounds | By 8 |
| :---- | :---: | :---: | :---: | :---: |
| Still, mixed aim | 469 ms | 99.5% | 469 ms | 99.5% |
| Strafing, mixed aim | 562 ms | 85.1% | 483 ms | 98.1% |
| Strafing, chest start | 549 ms | 91.6% | 484 ms | 100.0% |
| Strafing, head start | 761 ms | 26.4% | 474 ms | 81.7% |

Strafing from a chest start, the 30 kills in six shots 96% of the time against 53% with the 45\. Standing still both average 469 ms. The 30 also sprints out in 200 ms against 233\. For 200 ms ADS on Support, run the 30 with Hybrid Suppressor L and Slim Handstop. Strafing at 60 m that costs you three percentage points by shot eight.

**L110**				720 RPM		300 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 100 rd

My pick of the 100-rounders. At 20 m it loses 20 ms to the M123K. By 40 m it’s 54 ms quicker and by 60 m the kill rate is 75% against 54%.

**M123K**			831 RPM		300 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 100 rd

A 100-round M433 with a 350 ms sprint-out. At 20 m it averages 247 ms once you’re ADSed. If you sprint into somebody, you spend longer waiting to fire than it takes to kill them.

**M250**				675 RPM		300 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 50 rd

4BTK at every distance tested. At 30 m this averages 350 ms against 399 for the L110. I’d take the M250 for single targets and the L110 if I wanted twice the ammunition.

**M/60**				514 RPM		250 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Slim Handstop / Violet / Hollow Point / 50 rd

Worth using HP. Two heads kill through 21 m, two heads and a chest through 75 m. The 50-round belt and Slim Handstop give this one 250 ms ADS and faster ADS movement than the other belt guns here.

**M240L**			600 RPM		300 ms ADS		0.22° moving spread

Standard Suppressor / Heavy Extended / Stippled Stubby / Violet / Standard / 75 rd

I’d take the lower recoil on a gun that strafes this slowly. Standard and Stippled cut it from 0.718° to 0.639° and save 25 ms standing still at 40 m. If you strafe a lot, Long Suppressor and Ribbed Stubby give you 0.13° moving spread and save 46 ms on the move at 40 m.

**M121 A2**			655 RPM		300 ms ADS		0.22° moving spread

Hybrid Suppressor L / Heavy Extended / Ribbed Stubby / Violet / Standard / 50 rd

Same 3BTK range as the M240L at 655 RPM against 600\. The M121 is 13 ms faster at 20 m. At 60 m it kills in 15 shots 56% of the time against 65% for the M240L.

**Z84M**				720 RPM		300 ms ADS		0.22° moving spread

Standard Suppressor / Heavy / Stippled Stubby / Violet / Standard / 100 rd Agility

720 RPM, 3BTK through 21 m, 100 rounds. At 40 m standing still, Standard and Stippled beat Long Suppressor and Ribbed Stubby 51% to 45% for kills in eight shots. Strafing, both get 41%. I’d still take the M240L for ADS.

**Z84M, hipfire**		720 RPM		300 ms ADS		0.32° moving spread

No muzzle / Short / Canted Vertical / 50 mW Green / Flashlight / Standard / 100 rd / Rail Cover

This is the one I’d actually use. Moving hipfire spread drops from 9.25° to 0.98° and sprint-out from 300 to 167 ms. ADS is still 300 ms. You lose the suppressor and 121 m/s of velocity. Moving ADS spread goes from 0.22° to 0.32°.

# **DMRs**

I’m assuming you fire at the ROF cap. I’d use the **LMR27** out to 60 m and the **SVK** past that. Both are considerably easier to use at their respective ROF caps than the M39 and SVDM.

*Builds include a 10-point optic. Unless noted, half the attempts are stationary and half are strafing.*

**LMR27**			450 RPM		200 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Ribbed Stubby / Standard / 10 rd

Before travel time, four chest hits at 450 RPM take the same 400 ms as two at 150 RPM on the SVK. Missing once costs 133 ms instead of 400\. The downside is having ten rounds in a gun that needs four of them to kill.

**GRT-CPS**			360 RPM		167 ms ADS		0.22° moving spread

Hybrid Suppressor L / Basic / Slim Handstop / Synthetic Tip / 15 rd

Same chest damage as the LMR, 90 RPM slower. The reason to use it is the 15-round mag with ST. At 22–75 m one head and two chests do 103.125 damage. The LMR with Standard ammo needs two of the three to hit the head at that distance.

**LMR27 and GRT-CPS at range**

For an LMR you’re going to use pre-ADSed I’d take **Long Suppressor, Light, Violet, ST and ten rounds**. On the GRT use **Long Suppressor, Extended, Slim Handstop, Violet, ST and 15 rounds**.

75 m at max RPM. Mean time on successful kills and chance of killing before the mag runs dry.

| Setup | ADS | Mean time | Kill % |
| :---- | :---: | :---: | :---: |
| LMR27, Ribbed | 200 ms | 617 ms | 89.5% |
| LMR27, ST \+ Violet | 250 ms | 546 ms | 89.7% |
| GRT-CPS, Basic | 167 ms | 652 ms | 91.4% |
| GRT-CPS, Extended | 200 ms | 566 ms | 90.2% |

**SVK-8.6**			150 RPM		300 ms ADS		0.22° moving spread

Hybrid Suppressor L / Basic / Ribbed Stubby / Violet / Standard / 10 rd

Two chest hits kill at every range. At 150 RPM a miss costs 400 ms, so I’d keep Standard ammo and take the two recoil tiers from Ribbed Stubby. At 100 m the SVK still kills within ten shots 92% of the time.

**VSSM, full auto**		800 RPM		200 ms ADS		0.32° moving spread

Suppressed (20 pt) / Slim Handstop / Long-Range / 20 rd / Full Auto

Full Auto gives you the same 800 RPM as the SCW-10 with five more rounds in the mag. The SCW aims 33 ms faster and kills 45 ms faster at 20 m even if you start ADSed.

**M39 EMR**			257 RPM		300 ms ADS		0.22° moving spread

Long Suppressor / Basic / Alloy Vertical / Violet / Hollow Point / 20 rd

I’d give up 50 ms of ADS for Alloy Vertical. Strafing at 60 m I get the kill in four shots or fewer 66% of the time against 52% with Folding Stubby. Standing still they’re identical. If you can live with 15 rounds, changing just the mag gets you 0.13°, 250 ms ADS and 78% on the same test.

**SVDM**				300 RPM		300 ms ADS		0.32° moving spread

Hybrid Suppressor L / Extended / Ribbed Stubby / Hollow Point / 10 rd

At 60 m strafing I get the kill by shot four 44% of the time against 33% with Long Suppressor, Basic and Canted Stubby. I’d stop at 0.32°. Long Suppressor, Light and Alloy Vertical get you 0.22° and 45%, but standing still your chance of killing in ten shots drops from 81% to 68%.

## **HP on the M39 and SVDM**

At 22–75 m both do 37.6 chest damage. With HP a head and an arm do 37.6 × (1.75 \+ 0.91) \= **100.016 damage**. That’s close enough to 100 that I’d check the arm hit in the test range before quoting it. A head and a chest give you 103.4.

**Mk 1 Mod 0**			257 RPM		167 ms ADS		0.22° moving spread

Hybrid Suppressor L / Light / Ribbed Stubby / Standard / 10 rd

The Mk 1 still does 41.5 damage at 100 m. I’d use Light with Ribbed if you ADS into fights. If you’re already ADSed you can get the same recoil and moving spread with Light Extended, Alloy Vertical and Rail Cover at 200 ms ADS.

## **Mk 1 Mod 0 at 257 RPM**

All three use Hybrid Suppressor L, Standard ammo and ten rounds. Mean time on kills and chance of killing before the mag runs dry at 75 m.

| Mk 1, 257 RPM | ADS | Mean time | Kill % |
| :---- | :---: | :---: | :---: |
| Light Extended, Alloy, Rail Cover | 200 ms | 874 ms | 83.9% |
| Light, Ribbed | 167 ms | 902 ms | 83.9% |
| Light Extended, Slim Handstop, Violet | 167 ms | 824 ms | 72.4% |

Light Extended with Slim Handstop and Violet gets both the 167 ms ADS and 0.13° moving spread. Its 824 ms average excludes the 28% of attempts which failed. I’d rather have the extra recoil reduction on either of the first two.