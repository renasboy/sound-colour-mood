"""Rebuild from the four CC0 repositories in README, with NumPy and ffmpeg.
python3 pack-band.py /path/to/Discord-SFZ-GM-Bank /path/to/karoryfer.shinyguitar /path/to/VSCO-2-CE /path/to/Meta-open-sound
"""
import base64, json, subprocess, sys
from pathlib import Path
import numpy as np

keys, guitar, winds, bass = map(Path, sys.argv[1:])
def pack(name, paths, duration, level, decay):
    rate = 16000
    bank = []
    for midi, path in paths:
        raw = subprocess.check_output(['ffmpeg','-loglevel','error','-i',path,'-ac','1','-ar',str(rate),'-t','2','-f','f32le','-'])
        wave = np.frombuffer(raw,'<f4')
        # Keep a little of the breath, trimming leading silence on each take.
        threshold = .15 if name in ('trumpet','clarinet') else .055
        start = max(0, np.argmax(abs(wave)>threshold*max(abs(wave)))-48)
        wave = wave[start:start+round(rate*duration)].copy()
        wave[:48] *= np.linspace(0,1,48)
        body = wave[800:8400]
        spectrum = abs(np.fft.rfft(body*np.hanning(len(body)),rate*20))
        target = 440*2**((midi-69)/12)
        # Bass often has a stronger second harmonic than fundamental.
        harmonics = (1,2,3) if name=='electricBass' else (1,)
        bins = np.arange(round(target*19.6),round(target*20.4)+1)
        hz = bins[np.argmax(sum(spectrum[bins*k] for k in harmonics))]/20
        assert abs(1200*np.log2(hz/target)) < 25, path
        wave *= np.exp(-decay*np.arange(len(wave))/rate)
        wave[-1920:] *= np.linspace(1,0,1920)**2
        wave *= level/np.std(wave[:3200])
        peaks = abs(wave)>1.24
        wave[peaks] = np.sign(wave[peaks])*(1.24+.44*np.tanh((abs(wave[peaks])-1.24)/.44))
        bank.append([hz,base64.b64encode(np.rint(wave*16384).astype('<i2')).decode()])
    Path('src/'+name+'.js').write_text('// CC0 recordings. See README and pack-band.py.\nconst '+name+'PCM='+json.dumps(bank,indent=1)+'\n')

ep = keys/'Discord GM/Melodic/005-Electric Piano 1'
pack('electricPiano',[(n,next(ep.glob(f'A_{n:03}__*.wav'))) for n in
      [45,50,55,59,62,65,71,76,81,86]],1.25,.59,1.4)
pack('electricGuitar',[(n,guitar/'Samples/electric'/f'{key}{n//12-1}_vl2_rr1_2.wav')
      for n,key in zip(range(45,85,3),['a','c','eb','gb']*4)],.89,.41,2.4)
def labels(notes):
    for n in notes:
        yield n,['C','','D','D#','','F','','G','','A','A#',''][n%12]+str(n//12-2)
pack('trumpet',[(n,winds/'Brass/Trumpet/sus'/f'Sum_SHTrumpet_sus_{key}_v1_rr1.wav')
      for n,key in labels([53,57,60,63,67,70,74,77,81,84])],.86,.4,1.65)
pack('clarinet',[(n,winds/'Woodwinds/Clarinet/susLong'/f'DCClar_susLong_{key}_v1_rr1_sum.wav')
      for n,key in labels([50,53,58,62,65,70,74,77,82,86])],.94,.45,1.5)
folder = bass/'systems/instruments/meta-electric-bass/ogg'
pack('electricBass',[(n,folder/f'INSBassElectric_String{string}_Finger_{key}_01.ogg')
     for n,string,key in [(28,'E','E1'),(33,'A','A1'),(36,'A','C2'),(40,'D','E2'),
                          (43,'G','G2'),(47,'G','B2'),(52,'G','E3'),(55,'G','G3')]],1.28,.57,1.1)
