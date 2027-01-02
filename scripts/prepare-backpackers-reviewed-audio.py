#!/usr/bin/env python3
"""Stage reviewed BPC WAVs privately; validate records, not genuine listening.
Never modify the repository, approve audio, upload, or mark a release published.
"""
import argparse
import ctypes
from datetime import datetime
import hashlib
import json
import math
import os
from pathlib import Path
import re
import runpy
import shutil
import stat
import subprocess
import tempfile
import unicodedata
from urllib.parse import urlsplit, unquote

ROOT = Path(__file__).resolve().parent.parent
STATUS = 'PRIVATE_LISTENING_DRAFT_NOT_APPROVAL'
STAGE = 'PRIVATE_AUDIO_RELEASE_PREPARATION_NOT_APPROVAL'
CHECKS = {'pronunciation', 'naturalness', 'identity', 'sync'}


def need(ok, msg):
    if not ok:
        raise ValueError(msg)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def unique(pairs):
    d = {}
    for k, v in pairs:
        need(k not in d, 'Duplicate JSON key: ' + k)
        d[k] = v
    return d


def parse(raw):
    return json.loads(raw, object_pairs_hook=unique,
                      parse_constant=lambda s: (_ for _ in ()).throw(ValueError(s)))


def private(p, exists=True):
    p = p.absolute()
    need(p.resolve() == p and Path(tempfile.gettempdir()).resolve() in p.parents
         and ROOT not in p.parents, 'Unsafe private path: ' + str(p))
    need(not exists or p.exists(), 'Missing path: ' + str(p))
    return p


def parent(p):
    p = private(p)
    s = p.stat()
    need(p.is_dir() and s.st_uid == os.getuid() and not (s.st_mode & 0o077),
         'User-owned private directory required')
    return p


def read(p, max_bytes=20_000_000):
    p = private(p)
    parent(p.parent)
    s = p.lstat()
    need(stat.S_ISREG(s.st_mode) and s.st_uid == os.getuid() and s.st_nlink == 1,
         'Invalid private source')
    with os.fdopen(os.open(p, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), 'rb') as f:
        ss = os.fstat(f.fileno())
        need((ss.st_dev, ss.st_ino) == (s.st_dev, s.st_ino), 'Source changed')
        raw = f.read(max_bytes + 1)
    need(0 < len(raw) <= max_bytes, 'Invalid source size')
    return raw


def write(p, raw):
    with os.fdopen(os.open(p, os.O_CREAT | os.O_EXCL | os.O_WRONLY | os.O_NOFOLLOW, 0o600), 'wb') as f:
        f.write(raw)
        f.flush()
        os.fsync(f.fileno())


def no_replace(src, dst):
    fn = getattr(ctypes.CDLL(None, use_errno=True), 'renameat2', None)
    need(fn is not None, 'Atomic no-replace directory rename unavailable')
    fn.argtypes = (ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_char_p, ctypes.c_uint)
    fn.restype = ctypes.c_int
    if fn(-100, os.fsencode(src), -100, os.fsencode(dst), 1):
        eno = ctypes.get_errno()
        raise OSError(eno, os.strerror(eno), str(dst))


def heard(s):
    normalized = unicodedata.normalize('NFKC', s).casefold().replace('’', "'").replace('‘', "'")
    # The established character Inés is spelled Ines in the English script.
    # Preserve the original blind record; only this exact name's orthography is equivalent.
    normalized = re.sub(r"(?<![\w])inés(?![\w])", 'ines', normalized)
    return ' '.join(re.findall(r"[a-z0-9]+(?:'[a-z0-9]+)*", normalized))


# Separately reviewed exact readings of character name spelling and one reduced contraction.
# Spelling is inaudible. Preserve blind originals; bind exception to exact script and audio.
# Do not expand contractions generally or accept arbitrary homophones.
ORTHOGRAPHY = {
    ('tr-06-l15', '1f96cdf95ae661223c601e32975581c8d39d0a87c5738debff819de90081864a', '986a7e1e9d16c1505dc13ccb93d585a1214f43205d25d77935a9395bd6a626a3'):
        ("You could have told me you were leaving. I had to hear it from Haru.", "You could've told me you were leaving. I had to hear it from Haru."),
    ('ma-09-l21', '6d205d2cc224609900fed08f5a6adc715f8ba25f0fc48d2f19e873517688f3e5', '4d70bd594e1b579895073ee50c8bdf86d6d474be153d8b1a09013585bdf79850'):
        ("We'll leave this one unlabeled until we've checked the order.", "We'll leave this one unlabelled until we've checked the order."),
    ('eg-03-l08', '38e960e476fd369b2d1de16e4dd176ac40c266edd625f0f063b6315cb8030da6', '68b74f0e9631390b03772083ed074ff695346f28ee76a5b69fde8c925c22fa4c'):
        ("You're right. I should have settled up when we got back.", "You're right. I should've settled up when we got back."),
    ('sg-12-l15', 'b59e233460a354998dd279beb8cd450736cba7f1270d209218f8ef8b9573950d', '815fa46246e9cf2aa76b3ec439742e8b9079d867aa663a80e64fe4f233be6c0d'):
        ("Next time you come over let's go back to that cafe with the boats.", "Next time you come over, let's go back to that café with the boats."),
    ('pe-09-l22', 'eaa77fd47fd25499414ad0452267eef46163de91f0f88468b25607b73a88128d', '0da0dab9fbb9871227fb2a5f113acde0716366f8a7c0c31699d6fb5ae0822287'):
        ("If I can't stay for the film, who will be running the projector?", "If I can't stay for the film, who'll be running the projector?"),
    ('ma-12-l07', 'e2ab272aa017d3f13506d5590e1fdbf8bc983b65161a2fee6b0d73cf77729a6f', '82b41b12a4ef7e8fcee267f5033f0059c469a863e7c7edffc303c6456abe8677'):
        ("You could have asked me that on your first day.", "You could've asked me that on your first day."),
    ('eg-07-l05', '6559c9768b3e22c451879fa6b03ffcf6160710d4fce2653166bb1ce2795a0668',
     '949dc4266619837fe745eff70bfcc2a93267deefef5d5c5b511bf7964560eccc'):
        ('Would you sell it for that much, Yusuf?', 'Would you sell it for that much, Youssef?'),
    ('eg-11-l09', 'd2b64ab82af3f9020d7da21cf5388def4cb3a4965af7137220bb30828c3d0457',
     'daf5f89debe51d8c23807f617ec46834a362a196792d1a7711da5462cf43119d'):
        ('Give Yusuf a hand. He just made his debut as the daughter.',
         'Give Youssef a hand. He just made his debut as the daughter!'),
    ('eg-12-l10', '3c9555168eaae2ff29048ccfca2588633485d3070fb4cef781055947948470d2',
     '4467a667acaef80979a07b6bac698b3106f0449f2bcbc0fdd1581e28290328ca'):
        ("You could have told me before we passed it again.",
         "You could've told me before we passed it again."),
    ('th-10-l05', '983a6d3e6b8334c90ae22765499fb7de5a75ed3dd474283d3cc508ce088b5759',
     '452710c3301445ec5223ca3bb3cf02ec7a6d1515581694b9b4a67fe996aaf51f'):
        ('Knock, come back this way. Leave the door to the workers.',
         'Nok, come back this way. Leave the door to the workers.'),
    ('mx-04-l12', '330a6ddc5fc21056bf34729e3967d8761e083009737e93fba6770525837764d6', '5ab03cc1de87eb666c3d2361a0c055b819dc99d20a7d48ae753a66aea0bc9927'):
        ('You could have told me you were asleep.', "You could've told me you were asleep."),
    ('mx-06-l05', '4ba99bff4a9a50c5dfe3b61307b8ac21d3bd79722fb08a360155131414aeb78b', '9cdc113f358bb257647068c62c476f2bf81e61c92031c36207aa71cccee658f9'):
        ('You could have asked me last night. We were sitting right here.', "You could've asked me last night. We were sitting right here."),
    ('pe-12-l02', 'a59593731a91efb242392a5deda3e6b7380701b38151bbb604c7a30d0c029d0d', '604d95e88352dc9bc93070d0aec64f478e9fb46eb3984db8391738b5c0b59684'):
        ('I could have sworn the hostel was right in front of me.', "I could've sworn the hostel was right in front of me."),
    ('pe-12-l04', 'a59593731a91efb242392a5deda3e6b7380701b38151bbb604c7a30d0c029d0d', '604b58654b11bf9703a2d0e4d41d69606a18e6d8d1ea9a2a7e7e7eeac85b55d1'):
        ('I still think we could have seen all those places in a week.', "I still think we could've seen all those places in a week."),
    ('pe-12-l12', 'a59593731a91efb242392a5deda3e6b7380701b38151bbb604c7a30d0c029d0d', '2bf7a6e61161b85ff8ff4ff0b8ee07937bf0e036de25b718eff21cb34d3eb41f'):
        ('Every last one. You should have seen the flowers they put in them.', "Every last one. You should've seen the flowers they put in them."),
}


# R143: independent full-line supplemental listening, exact SHA-bound English spelling/reduction only.
R143_ORTHOGRAPHY = {
    ('kh-05-l06', '053c8dc02851883afc313d6ae9537f92081a1664c2b1135702c33456e3a25cf8', '03ba23292518fbf77d428a05081b6ddeda354a4455e1ca36d8e81d8ca881085c'): (('Aw-kon. Now teach him how to say it in Japanese.', 'Or-kun. Now teach him how to say it in Japanese.'), ('Aw-kohn. Now teach him how to say it in Japanese.', 'Or-kun. Now teach him how to say it in Japanese.')),
    ('kh-05-l09', '053c8dc02851883afc313d6ae9537f92081a1664c2b1135702c33456e3a25cf8', 'f5343522492063e85b74f8e5d9955ad62637711395a3318fab9e1985c36f1555'): (('Which color would you pick for yourself?', 'Which colour would you pick for yourself?'),),
    ('ma-06-l06', '51abdcd52e5d9a0c58a76d151eb5a4eee94a7eeed6ebd149e21bc534b8857d41', '797be36f337cf8e9f0f2a1aa56f82fd30989a0a1656d0e3fc0817e748c5926ef'): (("I'll call you before I say yes. I should have done that last time.", "I'll call you before I say yes. I should've done that last time."),),
    ('ma-01-l18', 'f8c11e444e8207b5c48571e1a11f449c94d0641dc0479f0998653cdca1377933', 'e11add4945b3a55e5b04641fc13497cc876b74673068bc2d3662c0c2b0b24f4d'): (("No, but that's where I should have turned left.", "No, but that's where I should've turned left."),),
    ('ma-01-l13', 'f8c11e444e8207b5c48571e1a11f449c94d0641dc0479f0998653cdca1377933', '8e0f3bc1663955cb2463d65259ff208153dd01dc69a33a91cd0f5699fc51d932'): (('Listen. Can you hear the metal workers?', 'Listen. Can you hear the metalworkers?'),),
    ('ma-01-l06', 'f8c11e444e8207b5c48571e1a11f449c94d0641dc0479f0998653cdca1377933', '42c35de910b48d7e976554cf2649c27f83ca3eba373edf9998404a21741b9186'): (("I'm going to a tile workshop tomorrow. Wanna come along?", "I'm going to a tile workshop tomorrow. Want to come along?"),),
    ('mx-08-l08', '3a85daba5c26253f34cd06b4eca175707e5090e6ad133dd538ecf19c67a58033', 'bc8062bb547d3371dc9be5cf544a18db7b50a3609f3f2082839704f830581060'): (('Ten minutes would have been nice, though.', "Ten minutes would've been nice, though."),),
    ('sn-02-l21', 'a34a4ace3ea8841a6713f9ecedd2379fbd3331179ede21bdd11f745bf2bd4e21', '31a9404f6e778fab5f61d24ee8370e38c007909795ab67784980c9a9c37407a8'): (("At this rate, I'm never going to leave San Louie.", "At this rate, I'm never going to leave Saint-Louis."),),
    ('sn-01-l12', 'efda75981230ac7af22e4f74bed82cdad1c999782d4ec8f05f1828bfda75a893', 'ae6fbcaf2051054f6a060a40240fa8814e0b755441b8315f18707b4a4e3e4606'): (('Mind if I come along to San Louie?', 'Mind if I come along to Saint-Louis?'),),
    ('sn-01-l05', 'efda75981230ac7af22e4f74bed82cdad1c999782d4ec8f05f1828bfda75a893', '803854f775afba512e6f2ffb2740fcdb4800a714c2a766da1853643c60a789ec'): (('Any chance you could come up to San Louie?', 'Any chance you could come up to Saint-Louis?'),),
    ('sg-05-l13', '39342ba0cb6a901f84160b00b7b45e4db5fe3228dab10436317a3930e46ff549', '60f9e37958880f93b8c8d8c87344b800170976849120eab0ae615124e8256cb9'): (("I'd rather not have (of) my picture taken today.", "I'd rather not have my picture taken today."), ("I'd rather not of my picture taken today.", "I'd rather not have my picture taken today.")),
    ('sg-05-l02', '39342ba0cb6a901f84160b00b7b45e4db5fe3228dab10436317a3930e46ff549', '243191cd436ab0ab43fa7fda7803f147b60f6be13dec5b85eaeeeed544b04fb7'): (("Yes! I thought I'd left it at the cafe.", "Yes! I thought I'd left it at the café."),),
    ('sg-05-l01', '39342ba0cb6a901f84160b00b7b45e4db5fe3228dab10436317a3930e46ff549', '3a312a39a7b1f12865331f8739f9e4a52c4ae4432e066ab939d93bbc5a1f467b'): (('Are you missing a dark grey pouch with a red loop on it?', 'Are you missing a dark gray pouch with a red loop on it?'),),
    ('th-07-l05', '639253d291b7e131d8cc8d8db955f179b65ac8ad0257d48cdb4ee7849869fcc2', '9b16bb5a3694d0e5d168f22a32d80bac3090b4875a37d8c302aae0fff3379884'): (('Knock asked you a question. Could you answer him first?', 'Nok asked you a question. Could you answer him first?'),),
    ('eg-05-l18', '037c807c3f4dacf434931ffd69500dea2123df5c91de23735c8b2d7de61649e6', '8f8fd1e776d4049009c4cf738bd71d415272bc02cab79458d1fa17e3fd96e16f'): (('Bring Yusuf. I want to hear his side of the story.', 'Bring Youssef. I want to hear his side of the story.'),),
    ('eg-05-l01', '037c807c3f4dacf434931ffd69500dea2123df5c91de23735c8b2d7de61649e6', 'f99b2be3b9b288d47e05909985ec220f3fda27380f22029bf42ca9201bcdf952'): (('Yusuf asked me to say hello.', 'Youssef asked me to say hello.'),),
    ('kh-12-l14', '3c51c4ed68ff789f57d1f6d05fad8f125adb212f51431a80666f7d74940c8ffa', 'a943646a274ca87c2d477d11c842a5121f5dd5908a1b1f198610cb7942b28f38'): (('I wanna know who you meet there.', 'I want to know who you meet there.'),),
    ('ma-10-l20', 'eac3a406c8fe217394e0ad9e451ead019c9f3c939190b9daebb10d03e6698e46', '51bcdd0bf3ea316d67cb46fdd7c397646eda060adae3a40c8e207fd62e879171'): (("I do. I should have told you that at dinner. But I'm leaving the day after tomorrow.", "I do. I should've told you that at dinner. But I'm leaving the day after tomorrow."),),
    ('ma-10-l11', 'eac3a406c8fe217394e0ad9e451ead019c9f3c939190b9daebb10d03e6698e46', '01e92cfd371bdb85a9fe7f812d4509061a642f7f0ae89360a278a0a3759964c2'): (('Ren, do you wanna spend Sunday with me?', 'Ren, do you want to spend Sunday with me?'),),
    ('sg-11-l01', '1f4825a6c2d3c1a35e2c41a6c447a223dd047e3697e4c24df7f3113478df78ab', '7c39bbf5a14f32a24145e3452ac5ab67042763301c8dd34a8bf336031ce6da58'): (('Do you know how many orders I could have filled in that time?', "Do you know how many orders I could've filled in that time?"),),
    ('sg-09-l17', 'b4b493a6873fd365d59bcba774e094ce6d904f0796f0d2cd16291f73b34a4deb', '39809da7377647aa5d29d283373c06606349558f913c0bfd13101476c13cdab3'): (('Sorry, Farid. Are you still at the cafe on the next street?', 'Sorry, Farid. Are you still at the café on the next street?'),),
    ('sg-09-l13', 'b4b493a6873fd365d59bcba774e094ce6d904f0796f0d2cd16291f73b34a4deb', '083f122d5accfc6ef822e78d820e18bba2c249dd9f822444aa2377b1f8683ee3'): (('Well, you could have asked me sooner.', "Well, you could've asked me sooner."),),
    ('sg-09-l12', 'b4b493a6873fd365d59bcba774e094ce6d904f0796f0d2cd16291f73b34a4deb', '4a62236009e373a1cf38c445eb65a8defd9e4fd99d8c576fa4bfbc70f0bdd85c'): (("I haven't checked. I wanna have breakfast with you tomorrow.", "I haven't checked. I want to have breakfast with you tomorrow."),),
    ('sg-10-l02', 'db703e1f8a43961ea74731849bb43f1d3e2f09df917e05af0de44231ea7fafff', 'a2dc394d5aa6eb784b76033c7b16368809ffa69aeaea9ded44cfd4461db85c04'): (("It's my pay I want, Fareed. Eat your toast.", "It's my pay I want, Farid. Eat your toast."),),
    ('in-14-l06', '155011909628f66748638252daeab72150d5e159eb09a8fc4df164949f6e6592', '5fddcc06756659aa4ed3a97c2363bf06dba4a5218242cd5b7eca3a78c5d0be69'): (("I nearly didn't recognize you without your lunchbox.", "I nearly didn't recognize you without your lunch box."),),
    ('tr-04-l20', '2db973621b652b8879f2001f2702d57a1ed6cacb3b0a8a167e315f4abf0eccb2', '398c9b9210b0390c201f5036af08031709e9f38cf0542fc1ad61d79064a73137'): (('Tomorrow I get to walk into a cafe and order my usual.', 'Tomorrow I get to walk into a café and order my usual.'),),
    ('tr-02-l20', '29c189ec1cc954a605226b8d49e47081116acddc8b41e09c2fc8791160a05a72', 'db707917dd34fcca3f511f422ce0e9a160f4487fb4c42aae24c7603dc1a98df4'): (('Mind if I tag along as far as Karakoy?', 'Mind if I tag along as far as Karaköy?'), ('Mind if I tag along as far as Kara-koy?', 'Mind if I tag along as far as Karaköy?')),
    ('tr-01-l20', '177f4e3f30d2f5b875960e0164c135625e9d0e4a621961632273d7edede01235', 'bfd2eb1dd27edecbdb8d23ee5242d041ee7ce335ea78ee2f408c530e035cc5e8'): (('Excuse me, does this one go back to Kadukoy?', 'Excuse me, does this one go back to Kadıköy?'), ('Excuse me, does this one go back to Kah-duh-koy?', 'Excuse me, does this one go back to Kadıköy?')),
    ('tr-01-l16', '177f4e3f30d2f5b875960e0164c135625e9d0e4a621961632273d7edede01235', '6b873f41685e8fc1979b61e1547b21bef99de0ccc23a366eb73f9d6ea54219fb'): (("I'll be back to help you get it off at Karakoy.", "I'll be back to help you get it off at Karaköy."), ("I'll be back to help you get it off at Kara-koy.", "I'll be back to help you get it off at Karaköy.")),
    ('tr-01-l05', '177f4e3f30d2f5b875960e0164c135625e9d0e4a621961632273d7edede01235', '3a8cac260ca2b1ce8b95afe4c4b74aeb42c237249442d1feeb3a6ab5db60677a'): (("I'm Celine. Let's see if we can make one good set between us.", "I'm Selin. Let's see if we can make one good set between us."), ("I'm Seh-leen. Let's see if we can make one good set between us.", "I'm Selin. Let's see if we can make one good set between us.")),
    ('eg-02-l04', '231a2d3755faf86c9acf559142c03f901a0fbd6a7295321eff561ba620c59b79', '58a70e7da653bb1cf6d9c67d34ccebead14d3384f7ce97b0c82565b07b4c35b8'): (('I remember it. Yusuf helped me mend that corner.', 'I remember it. Youssef helped me mend that corner.'),),
    ('tr-09-l01', '35fab7fa8390d99135f7f0d5e670fa83e4401c3b5625380b8dd38a0f5dd4b527', '105642456bcb57251e7b7ed98a1729a482325dfab81bed1df628c30d307c7103'): (("We're looking for the bus to Goreme. Is this the right number?", "We're looking for the bus to Göreme. Is this the right number?"), ("We're looking for the bus to Gureme. Is this the right number?", "We're looking for the bus to Göreme. Is this the right number?"), ("We're looking for the bus to Gur-em-eh. Is this the right number?", "We're looking for the bus to Göreme. Is this the right number?"), ("We're looking for the bus to Göreme (guh-REH-meh). Is this the right number?", "We're looking for the bus to Göreme. Is this the right number?")),
    ('tr-09-l09', '35fab7fa8390d99135f7f0d5e670fa83e4401c3b5625380b8dd38a0f5dd4b527', '7f1f79d473977900d6139a819acc831dc4cc236cac3bcb902367b3409f4ac18f'): (('You should have seen me the day I left Tokyo.', "You should've seen me the day I left Tokyo."),),
    ('tr-08-l20', '44c826547c111bbe7e5b247f027d5e7c9d1cac95657441064cf7786683a0faa8', '72d21570544256d71252b3055d5f77e5431790bea14336e2f857e5b9ddf557cd'): (('Yes. And Celine, would you come with me to the office tomorrow?', 'Yes. And Selin, would you come with me to the office tomorrow?'), ('Yes. And Seh-leen, would you come with me to the office tomorrow?', 'Yes. And Selin, would you come with me to the office tomorrow?')),
    ('tr-11-l16', 'b7565c4f03f868dd280582806e8cdc2cf872379cd311716cfa0afd9442c0cf38', 'ebea2616fb2a2565751552020fcbdd2996290316c0cec564ae1b9023378a2ec1'): (("Send it to Celine. I'm up to my elbows in ice.", "Send it to Selin. I'm up to my elbows in ice."), ("Send it to Seh-leen. I'm up to my elbows in ice.", "Send it to Selin. I'm up to my elbows in ice.")),
    ('np-12-l11', '73296c226512847da613c70d7dbaa8366c898d6a5cf006926951bc67b3e47fb2', 'e31cc08e904d26b8e8b989dabd478bdd2c097cd7598c44f25e1ca8cfc3ea614b'): (('In that case, you might wanna sit down.', 'In that case, you might want to sit down.'),),
    ('in-10-l14', 'ff5a99ddcbb8daad7031008d15097225d4fb611400b46349a4b63d921c898a49', '1de8d5d2431e08074a73adc0b4ee78d06b248eaecf37a53cd04f81cca25df9c9'): (("You could have told me. I'd have been here at four.", "You could've told me. I'd have been here at four."),),
    ('np-08-l23', '7eb6f38518c66092c740db387114d5715e835791b831aebd1a030e4ad4852293', '18196a89482ba723343f7f8eb2ce61f90c41b1cd705a9227fb8c610ee87ade51'): (('Do you wanna see the one where she catches him sitting on it?', 'Do you want to see the one where she catches him sitting on it?'),),
    ('np-07-l13', '019442c1c55033d21682f2b18f80f7d8cf7e8b343d44ee21a94f8bc0a0472545', 'ff90261da312fca9ae941d6885079d16e233d502794691233f9bfbacf5af9435'): (("Please. There's something I wanna write down before I change my mind.", "Please. There's something I want to write down before I change my mind."),),
    ('np-10-l21', 'a0de5a1aa54c8dc414c3aeee13c43bb884332fb3efa5cf0eb9d265acf8c22fa3', '8641654db794b354cec3ad24724e61117f7db888e9051bc50fb0a79061334698'): (("Will you wake me when you get up? I don't wanna miss breakfast with you two.", "Will you wake me when you get up? I don't want to miss breakfast with you two."),),
    ('np-06-l16', 'ad707fd1da3868f669c240208ae78afbc4eb3014921bd3ab8544c954b3e0bc7f', 'ee7450fcc176307b160c28cd25768b3ad50ec1262251ea02b5680159f196723b'): (('Do you wanna borrow my eraser?', 'Do you want to borrow my eraser?'),),
    ('np-02-l11', '34f470082fcc5fa766a2ba0baf4bf45b681095ce6d5c5710142885c5e740c80d', '5ccb064f8f3da6e3a1cc2c2d1688957baf13130ae03802656a86f24b249ef258'): (('They belong to the tea house now. I gave them to her last year.', 'They belong to the teahouse now. I gave them to her last year.'),),
    ('np-02-l10', '34f470082fcc5fa766a2ba0baf4bf45b681095ce6d5c5710142885c5e740c80d', 'b4f23ce525039fa3b6a4a773af5a9c04e66f89c113c7066ead73168217a8586f'): (('Oh, are these yours? I thought they belonged to the tea house.', 'Oh, are these yours? I thought they belonged to the teahouse.'),),
    ('vn-06-l17', '31ccd5cf576876c55ce0db193571c2d4f434e3649a64e1b7db43cdd78acb888d', 'afc7814566aa91a5b455679539b6bb87006b58739605f95dc7b4daf53f1760aa'): (('Is yellow your favorite color?', 'Is yellow your favourite colour?'),),
    ('tr-05-l11', '0f65858296862ad433133208eacd6b618c68fe53eba013063427803175d797c0', '47de888dadb7f34c0e51f1652263be681ff592e57d8138297782eb0c8d3b1ff4'): (('What kind of things does Lena like to photograph?', 'What kind of things does Lina like to photograph?'),),
    ('tr-05-l06', '0f65858296862ad433133208eacd6b618c68fe53eba013063427803175d797c0', 'b0276394710602ffb81b8ecf2a56a001fe774de508183aec3cfc7d6139242904'): (('And where does Lena sit? The one who just texted you.', 'And where does Lina sit? The one who just texted you.'),),
    ('in-03-l07', 'dc9da9a0ec0bf7b82fdf183169c05c52616e0813c78b1c5a4bf5de7fe08a3242', '419c8d39c39d8f9e7d46e444c09abeb6d5a3bff01d09b65a142edc75ec6f5770'): (('Wanna switch seats?', 'Want to switch seats?'),),
    # R145: only these complete readings, bound to script and recording after three rechecks.
    ('in-01-l09', '382211a5232c11b05232aaca68a9594739e8470d70a6fc653e9714340a29b34e', '3942a70e2745375c7b581fd44f40f9468f618da07636abb2d9ad8fa45013a72f'): (("That's what I wanna find out. Come and ask with me.", "That's what I want to find out. Come and ask with me."),),
    ('in-01-l18', '382211a5232c11b05232aaca68a9594739e8470d70a6fc653e9714340a29b34e', '0b1aceb4e27f7288d9324ea28cdccd145c3e503c687252614929fd6048d22606'): (("No. I just don't wanna say yes to everything and run out halfway.", "No! I just don't want to say yes to everything and run out halfway."),),
    ('vn-09-l10', 'bb4a2dbacde2d34d37f82fca090f6a0c43187e8684bd3582af0ab84706f64653', 'c87046f18d0b21dd71b9380b00e8f9b4f585526ba884a9d440b145ed796db139'): (("There's a place that serves great cao lau near the river. Wanna go?", "There's a place that serves great cao lau near the river. Want to go?"),),
    ('vn-09-l18', 'bb4a2dbacde2d34d37f82fca090f6a0c43187e8684bd3582af0ab84706f64653', '2ef6cb211635d2d3a9e745acf9fa304ef3d95b6df06ca8a9d82ed07004fb7f95'): (("Cao lau. Try some with the herbs. That's my favorite way to eat it.", "Cao lau. Try some with the herbs. That's my favourite way to eat it."),),

    ('vn-03-l08', 'f10a6cc2c96ab089b861e68e01777713fcafc26798d28d95c91a5d30ea494649', '38ae779e05808371a9305a158d709eb318b73bf66b90e479c973cf6ca50cd7f7'): (('I thought I traveled light until today.', 'I thought I travelled light until today.'),),
    ('vn-03-l11', 'f10a6cc2c96ab089b861e68e01777713fcafc26798d28d95c91a5d30ea494649', '0c61f6ed7d6ff49a0608fdc51fd845b9a5fe314924f7dc7648d2b7678123c806'): (("Call me and we'll speak to Lin together.", "Call me, and we'll speak to Linh together."), ("Call me and we'll speak to Lynn together.", "Call me, and we'll speak to Linh together.")),
    ('vn-03-l14', 'f10a6cc2c96ab089b861e68e01777713fcafc26798d28d95c91a5d30ea494649', 'da94a5e1c89a0983c350cbb78c65b0b382174b55520d57333d5a4d876263b733'): (("Don't leave the box with someone you haven't agreed on with Lin.", "Don't leave the box with someone you haven't agreed on with Linh."), ("Don't leave the box with someone you haven't agreed on with Lynn.", "Don't leave the box with someone you haven't agreed on with Linh.")),
    ('vn-08-l09', '3989ddf5101e8338e5a4deb2a9981c7b3c18b8ae3da5b826e1a94b88ac7646fc', '98d58339f7161c6bef5398d4297b870effb1caf86c98aa7dcd9f6d0c0e25209a'): (("Then he should've brought them in sooner.", 'Then he should have brought them in sooner.'),),
    ('sn-03-l05', 'a49071d38c5e00d021fcea329b958433635f950a82a915b28af20e79f61cc211', 'fee71fe121890fb66733625a957c02e074ad6601a2fa9d1fa932d50dbfbaff6c'): (('I could have sworn that last one was you.', "I could've sworn that last one was you."),),
    # BO08.12: retain the independent transcription of the connected speech.
    ('bo-08-l12', 'a43832c230f919c652f27a938a7695ab046362344232df3487bb59ae292902f3', '2cf4a1b951bca992d14f4a3c3d988aeb8f2cde04ae425fb2a8b885ae789a332f'): (('Do you wanna ask if we can go back?', 'Do you want to ask if we can go back?'),),
    # SN06: preserve independent transcripts of these two connected forms.
    ('sn-06-l25', 'fc978f212bb1bb9d3378aa7aacf5641d3beb4770a73638b089df8f6059806f32', 'b63353eb4e2645ebe40e95bbf849072a269fca78c3e5bdc748a595dcdeb3af61'): (('You could have told me there was only room for one.', "You could've told me there was only room for one."),),
    ('sn-06-l12', 'fc978f212bb1bb9d3378aa7aacf5641d3beb4770a73638b089df8f6059806f32', 'f57df3b3b6e9139fe40f2001ab448f26188dcde8ea7e922a1af72d06b0cd9e76'): (("Yes, I'll make sure they are back where they belong.", "Yes. I'll make sure they're back where they belong."),),
}


def heard_matches(r, c):
    actual, expected = heard(r['heard']), heard(c['en'])
    if actual and actual == expected:
        return True
    pair = ORTHOGRAPHY.get(tuple(c.get(k) for k in ('lineId', 'scriptSha256', 'sha256')))
    if pair and actual == heard(pair[0]) and expected == heard(pair[1]):
        return True
    return any(actual == heard(p[0]) and expected == heard(p[1]) for p in R143_ORTHOGRAPHY.get(tuple(c.get(k) for k in ('lineId', 'scriptSha256', 'sha256')), ()))


def who(s):
    need(isinstance(s, str) and 0 < len(s.strip()) <= 120
         and not any(unicodedata.category(c).startswith('C') for c in s), 'Invalid reviewer')
    s = ''.join(c for c in unicodedata.normalize('NFKC', s).casefold() if c.isalnum())
    need(s, 'Missing reviewer')
    return s


def exact(ep, c):
    cues = ep['scenes'][c['sceneId']].get('panelCues')
    trailing = ep['scenes'][c['sceneId']].get('trailingPanels')
    return {k: c[k] for k in ('episode','lineId','sceneId','sha256','scriptSha256')} | {
        'mangaVersion': ep['mangaVersion'],
        **({'panelCues': cues} if cues else {}),
        **({'trailingPanels': trailing} if trailing else {}),
        'afterDialogue': ep['scenes'][c['sceneId']].get('afterDialogue', False),
        'panelSha256': [p['sha256'] for p in ep['scenes'][c['sceneId']]['panels']]}


def require_fields(docs):
    # Diagnose both originals before media processing. Never fill in missing data.
    header = {'schema','status','productionApproved','modelPins','records'}
    row = {'episode','lineId','sceneId','sha256','scriptSha256','mangaVersion',
           'afterDialogue','panelSha256','recommendation','attested','checks',
           'heard','notes','playbackObservedSeconds','reviewedAt','reviewer'}
    errors = []
    for n, doc in enumerate(docs, 1):
        missing = header.difference(doc if isinstance(doc, dict) else {})
        if missing:
            errors.append(f"draft {n} missing " + ", ".join(sorted(missing)))
            continue
        if not isinstance(doc['records'], list) or not doc['records']:
            errors.append(f"draft {n} needs a non-empty records list")
            continue
        for i, item in enumerate(doc['records'], 1):
            missing = row.difference(item if isinstance(item, dict) else {})
            if missing:
                errors.append(f"draft {n} record {i} missing " + ", ".join(sorted(missing)))
                break
    need(not errors, 'Use original independent listening workbench exports. Do not convert notes. ' + ' / '.join(errors))


def check_trace(row, duration):
    # Browser evidence supplements the independent originals. A trace cannot prove listening.
    if 'playbackTrace' not in row:
        return  # Legacy and non-browser exports require separate source verification.
    t = row['playbackTrace']
    msg = 'Invalid playback trace'
    need(isinstance(t,dict) and t.get('method') == 'media-time-v1'
         and isinstance(t.get('intervals'),list) and t['intervals'], msg)
    total = end = 0.
    for pair in t['intervals']:
        need(isinstance(pair,list) and len(pair)==2 and
             all(type(x) in (float,int) and 0 <= x <= duration+.00501 for x in pair), msg)
        a,b = pair
        need(a >= end and 0 < b-a < 1.5, msg)
        end = b
        total += b-a
    need(math.floor(total*100+.5)/100 == row['playbackObservedSeconds'], msg)


def validate(data, docs):
    require_fields(docs)
    need(data['schema'] == 1 and data['status'] == STATUS and len(docs) == 2, 'Two independent drafts required')
    clips = {}
    for ep in data['episodes']:
        for c in ep['clips']:
            k = c['episode'], c['lineId']
            need(k not in clips and k[0] == ep['id'], 'Duplicate/mismatched clip')
            # The courtyard host in KH06, KH07 and KH10 has one recurring role.
            # Match the approved KH07 voice even when preparing just one other episode.
            if ep['id'] in {'kh-06','kh-07','kh-10'} and c.get('speaker') == '家主':
                need(c.get('voiceIdentity') == '上映会の中庭の家主' and
                     c.get('candidateVoice') == 'af_aoede', 'Recast courtyard host: ' + c['lineId'])
            if ep['id']=='kh-10' and (c['lineId']=='kh-10-l19' or c.get('speaker')=='友人'):
                # Scene 7 identifies the seated friend as a man, distinct from the caller.
                voice = c.get('candidateVoice') or ''
                need(c['lineId']=='kh-10-l19' and c.get('speaker')=='友人'
                     and c.get('voiceIdentity')=='きしむ椅子を気に入った友人'
                     and voice.startswith(('am_', 'bm_'))
                     and all(x.get('candidateVoice')!=voice for x in ep['clips'] if x is not c),
                     'Recast seated friend: ' + c['lineId'])
            clips[k] = ep, c
    need(clips, 'No clips')
    passed = []
    for d in docs:
        need(d['schema'] == 1 and d['status'] == STATUS and d['productionApproved'] is False
             and d['modelPins'] == data['modelPins'] and isinstance(d['records'], list), 'Draft/model differs')
        rows = {}
        for r in d['records']:
            k = r['episode'], r['lineId']
            need(k in clips and k not in rows, 'Unknown/duplicate draft line')
            ep, c = clips[k]
            need(r.get('panelCues') == ep['scenes'][c['sceneId']].get('panelCues'), 'Stale dialogue cue')
            need(r.get('trailingPanels') == ep['scenes'][c['sceneId']].get('trailingPanels'), 'Stale panel timing')
            need(all(r.get(key) == val for key,val in exact(ep,c).items()), 'Stale script/audio/panel')
            need(r.get('recommendation') == 'accept' and r.get('attested') is True
                 and set(r['checks']) == CHECKS and all(v is True for v in r['checks'].values()), 'Review incomplete')
            need(isinstance(r['heard'], str) and heard_matches(r, c)
                 and isinstance(r['notes'], str), 'Heard text differs')
            played = r['playbackObservedSeconds']
            need(type(played) in (int,float) and math.isfinite(played)
                 and max(c['seconds']-.35,c['seconds']*.9)-.00501 <= played <= c['seconds']+.00501,
                 'Invalid observed playback')
            check_trace(r,c['seconds'])
            need(datetime.fromisoformat(r['reviewedAt'].replace('Z','+00:00')).tzinfo is not None, 'Invalid review time')
            who(r['reviewer'])
            rows[k] = r
        need(rows.keys() == clips.keys(), 'Incomplete coverage')
        need(len({who(r['reviewer']) for r in rows.values()}) == 1, 'Mixed reviewers within a draft')
        passed.append(rows)
    for k in clips:
        need(who(passed[0][k]['reviewer']) != who(passed[1][k]['reviewer']), 'Same reviewer on both drafts')
    return passed


def head(expected):
    need(re.fullmatch(r'[0-9a-f]{40}', expected), 'Pinned commit required')
    def git(*args):
        return subprocess.check_output(['git','-C',str(ROOT),*args]).decode().strip()
    need(git('rev-parse','HEAD') == expected and not git('status','--porcelain','--untracked-files=all'), 'Checkout changed/dirty')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('folders', nargs='*', type=Path)
    p.add_argument('--output', type=Path)
    p.add_argument('--check-drafts', action='store_true',
                   help='Validate two original listening exports against private WAVs and current manga without staging')
    p.add_argument('--episode', action='append', default=[])
    p.add_argument('--draft', action='append', type=Path, default=[])
    p.add_argument('--expected-head')
    p.add_argument('--self-test', action='store_true')
    a = p.parse_args()
    if a.self_test:
        need(not a.check_drafts and not a.folders and not a.output and not a.expected_head and not a.episode and not a.draft, 'Self-test takes no inputs')
        self_test()
        return
    need(a.folders and (a.check_drafts != bool(a.output)) and a.expected_head and 1 <= len(a.episode) <= 332
         and len(set(a.episode)) == len(a.episode) and len(a.draft) == 2, 'Explicit selection, two drafts, either output or --check-drafts, SHA required')
    folders = [parent(f) for f in a.folders]
    drafts = [private(f) for f in a.draft]
    need(len(set(folders)) == len(folders) and len(set(drafts)) == 2
         and all(f not in d.parents for d in drafts for f in folders), 'Duplicate/unsafe input')
    if a.check_drafts:
        head(a.expected_head)
        originals = [read(d) for d in drafts]
        docs = [parse(raw) for raw in originals]
        require_fields(docs)
        wb = runpy.run_path(str(ROOT/'scripts/make-backpackers-listening-workbench.py'))
        data = wb['packets'](folders,a.episode,len(a.episode))
        checked = validate(data,docs)
        need([read(d) for d in drafts] == originals, 'Draft changed during check')
        head(a.expected_head)
        print(json.dumps({'status':STATUS, 'productionApproved':False, 'staged':False,
                          'lines':len(checked[0]), 'draftSha256':[sha(b) for b in originals]}))
        return
    output = private(a.output, False)
    need(not output.exists() and all(f not in output.parents for f in folders), 'New separate stage required')
    dest_parent = parent(output.parent)
    head(a.expected_head)
    subprocess.run(['node',str(ROOT/'scripts/check-backpackers-rewrite.mjs'),str(ROOT)],check=True,capture_output=True)
    manifest_path = ROOT/'editorial/rewrite/release-manifest.json'
    manifest_raw = manifest_path.read_bytes()
    manifest = parse(manifest_raw)['episodes']
    wb = runpy.run_path(str(ROOT/'scripts/make-backpackers-listening-workbench.py'))
    def packets():
        return wb['packets'](folders,a.episode,len(a.episode))
    data = packets()
    raws = [read(d) for d in drafts]
    reviews = validate(data,[parse(raw) for raw in raws])
    tmp = Path(tempfile.mkdtemp(prefix='.bpc-audio-stage-',dir=dest_parent))
    changes, paths = {}, set()
    try:
        for ep in data['episodes']:
            eid = ep['id']
            need(re.fullmatch(r'[a-z]+-\d{2}',eid) and manifest[eid]['scriptSha256'] == ep['scriptSha256']
                 and manifest[eid].get('audio') is None and manifest[eid].get('published') is not True,'Existing/stale release')
            seed = [ep['scriptSha256'],ep['mangaVersion'],data['modelPins'],[c['sha256'] for c in ep['clips']]]
            version = eid+'-audio-kokoro-v1-'+sha(json.dumps(seed,sort_keys=True).encode())[:16]
            need(not (ROOT/'rewrite/versions'/version).exists(),'Version already exists')
            assets, evidence = [], []
            for c in ep['clips']:
                line = c['lineId']
                u = urlsplit(c['url'])
                src = private(Path(unquote(u.path)))
                need(u.scheme == 'file' and not (u.netloc or u.query or u.fragment) and src.parent in folders
                     and re.fullmatch(r'[a-z]+-\d{2}-l\d{2,3}',line) and src.name == line+'.wav','Invalid WAV path')
                raw = read(src,4_000_000)
                rel = 'rewrite/versions/'+version+'/'+line+'.wav'
                need(rel not in paths and sha(raw) == c['sha256'],'Duplicate/changed audio')
                paths.add(rel)
                dest = tmp/rel
                dest.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
                write(dest,raw)
                need(sha(dest.read_bytes()) == c['sha256'],'Copied audio differs')
                assets.append({k:c[k] for k in ('lineId','sceneId','speaker','en','ja','seconds','sha256')} | {'path':rel})
                evidence.append({'lineId':line,'voiceIdentity':c['voiceIdentity'],'candidateVoice':c['candidateVoice'],'delivery':c['delivery'],'reviews':[r[(eid,line)] for r in reviews]})
            # Bind the proposal to exactly these bytes and panel order, without granting approval.
            binding = json.dumps({'release': manifest[eid], 'audio': {'version':version,'assets':assets}},
                                 ensure_ascii=False).encode()
            digest = subprocess.check_output(['node','--input-type=module','-e',
                "import {mediaDigest} from './scripts/backpackers-audio-approval.mjs';"
                "import fs from 'node:fs';const {release,audio}=JSON.parse(fs.readFileSync(0,'utf8'));"
                "process.stdout.write(mediaDigest({...release,audio}));"], input=binding, cwd=ROOT).decode()
            need(re.fullmatch(r'[0-9a-f]{64}',digest), 'Invalid proposed media digest')
            changes[eid] = {'expectedScriptSha256':ep['scriptSha256'],'expectedMangaVersion':ep['mangaVersion'],
                'expectedMediaSha256':digest,
                'proposedAudio':{'version':version,'format':'lines','verified':False,
                'review':'Private stage only; actual independent listening and rights gate still required.',
                'source':'Kokoro-82M v1.0 candidate; model Apache-2.0 / wrapper MIT.','assets':assets},'reviewEvidence':evidence}
        need(packets()==data and manifest_path.read_bytes()==manifest_raw and [read(d) for d in drafts]==raws,'Inputs changed during staging')
        head(a.expected_head)
        doc = {'schema':1,'status':STAGE,'baseCommit':a.expected_head,'releaseManifestSha256':sha(manifest_raw),'modelPins':data['modelPins'],'draftSha256':[sha(r) for r in raws],
             'productionApproved':False,'episodes':changes,'instructions':[
             'Not a mergeable release manifest; keep this review evidence private.',
             'Release operator must confirm genuine independent listening, stable cast, rights and approved costs; review records alone do not prove this.',
             'Check remote main and competing runs. Copy only newly approved version paths. Replace the private placeholder review with a public summary. Set verified and checkedAt only after final approval.',
             'Bind the final public audio entry to the reviewed mangaVersion and scriptSha256. No raw review notes or reviewer identities in the public manifest.',
             'Regenerate and run full checks and Pages deployment; mark published only after real public playback and reader/navigation checks.']}
        write(tmp/'release-preparation.json',(json.dumps(doc,ensure_ascii=False,indent=2)+'\n').encode())
        no_replace(tmp,output)
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)
    print(json.dumps({'status':STAGE,'episodes':len(changes),'lines':len(paths),'productionApproved':False},ensure_ascii=False))


def self_test():
    import copy
    c={'episode':'sg-01','lineId':'sg-01-l01','sceneId':'sg-01-s01','sha256':'a'*64,'scriptSha256':'b'*64,'en':'Where should I stand?','seconds':1.0}
    ep={'id':'sg-01','mangaVersion':'v7','clips':[c],'scenes':{'sg-01-s01':{'panels':[{'sha256':'c'*64}]}}}
    d={'schema':1,'status':STATUS,'modelPins':{'model':'d'*64},'episodes':[ep]}
    r=exact(ep,c)|{'reviewer':'Fixture A','heard':c['en'],'notes':'','checks':dict.fromkeys(CHECKS,True),'attested':True,'recommendation':'accept','playbackObservedSeconds':1.0,'reviewedAt':'2026-01-01T00:00:00Z'}
    a={'schema':1,'status':STATUS,'modelPins':d['modelPins'],'productionApproved':False,'records':[r]}
    b=copy.deepcopy(a); b['records'][0]['reviewer']='Fixture B'
    validate(d,[a,b])
    # Orthography comparison is restricted to approved line + script SHA + audio SHA and full text.
    for (lid, script, audio), (actual, expected) in list(ORTHOGRAPHY.items()) + [(key,pair) for key,pairs in R143_ORTHOGRAPHY.items() for pair in pairs]:
        clip = {'lineId':lid, 'scriptSha256':script, 'sha256':audio, 'en':expected}
        row = {'heard':actual}
        assert heard_matches(row, clip)
        for field in ('lineId','scriptSha256','sha256','en'):
            assert not heard_matches(row, {**clip,field:'different'})
        # Every fixture must actually mutate the heard text, including contractions.
        changed = 'Unrelated ' + actual
        assert heard(changed) != heard(actual)
        assert not heard_matches({'heard':changed},clip)
        assert not heard_matches({'heard':actual+' extra'},clip)
    assert not heard_matches({'heard':'You could have gone.'},{'en':"You could've gone."})
    for eid in ('kh-06','kh-07','kh-10'):
        for other in ('bm_george', 'af_alloy', ''):
            old=copy.deepcopy(d)
            old['episodes'][0]['id']=eid
            old['episodes'][0]['clips'][0].update(episode=eid, speaker='家主', voiceIdentity='上映会の中庭の家主', candidateVoice=other)
            try: validate(old,[a,b])
            except ValueError as err: assert 'Recast courtyard host' in str(err)
            else: raise AssertionError('Unmatched courtyard voice accepted')
    for old_voice in ('af_alloy', '', 'bm_fable'):
        old=copy.deepcopy(d)
        ep10=old['episodes'][0]
        ep10['id']='kh-10'
        ep10['clips'][0].update(episode='kh-10', lineId='kh-10-l19', speaker='友人',
                                voiceIdentity='きしむ椅子を気に入った友人', candidateVoice=old_voice)
        ep10['clips'].append(dict(c,episode='kh-10',lineId='kh-10-l18',speaker='男性',candidateVoice='bm_fable'))
        try: validate(old,[a,b])
        except ValueError as err: assert 'Recast seated friend' in str(err)
        else: raise AssertionError('Seated friend mismatch accepted')
    timed=copy.deepcopy(d)
    timed['episodes'][0]['scenes'][c['sceneId']]['panelCues']=[[1,1]]
    try: validate(timed,[a,b])
    except ValueError: pass
    else: raise AssertionError('Missing dialogue cue accepted')
    current=copy.deepcopy([a,b])
    for doc in current: doc['records'][0]['panelCues']=[[1,1]]
    validate(timed,current)
    for key,val in [('reviewer','Ｆixture A'),('sha256','e'*64),('afterDialogue',True),('trailingPanels',[2]),('panelCues',[[1,2]]),('panelSha256',['e'*64]),('scriptSha256','e'*64),('mangaVersion','old'),('attested',False),('recommendation','revise'),('heard','Something else'),('playbackObservedSeconds',.1),('playbackObservedSeconds',1.1),('checks',dict.fromkeys(CHECKS,False))]:
        bad=copy.deepcopy(b);bad['records'][0][key]=val
        try: validate(d,[a,bad])
        except ValueError: continue
        raise AssertionError('Accepted invalid '+key)
    for bad in [{**b,'records':[]},{**b,'records':b['records']*2},{**b,'modelPins':{}},{**b,'productionApproved':True}]:
        try: validate(d,[a,bad])
        except ValueError: continue
        raise AssertionError('Accepted invalid draft')
    for bad in [{}, {**b,'records':[None]}, {**b,'records':[{}]}]:
        try: validate(d,[bad,bad])
        except ValueError as err:
            assert 'draft 1' in str(err) and 'draft 2' in str(err)
            continue
        raise AssertionError('Accepted missing fields')
    for key in ('attested','checks','playbackObservedSeconds','heard'):
        bad=copy.deepcopy(b)
        del bad['records'][0][key]
        try: validate(d,[a,bad])
        except ValueError as err:
            assert key in str(err)
            continue
        raise AssertionError('Accepted missing '+key)
    tr = copy.deepcopy(b)
    tr['records'][0]['playbackTrace'] = dict(method='media-time-v1',intervals=[[0,.4],[.4,1]])
    validate(d,[a,tr])
    for bad in [None, [], [[0,.4],[.3,.9]], [[0,.5]], [[0,True]], [[0,1.3]], [[1,0]]]:
        tr['records'][0]['playbackTrace']['intervals']=bad
        try: validate(d,[a,tr])
        except ValueError as err: assert 'Invalid playback trace' in str(err)
        else: raise AssertionError('Invalid playback trace accepted')
    multi = copy.deepcopy(d)
    multi['episodes'][0]['clips'].append({**c,'lineId':'sg-01-l02'})
    docs = copy.deepcopy([a,b])
    for doc in docs:
        doc['records'].append({**doc['records'][0],'lineId':'sg-01-l02'})
    validate(multi,docs)
    docs[1]['records'][1]['reviewer']='Fixture C'
    try: validate(multi,docs)
    except ValueError: pass
    else: raise AssertionError('Mixed draft accepted')
    with tempfile.TemporaryDirectory() as dirname:
        base=Path(dirname).resolve();f=base/'a.json';write(f,b'{}');assert read(f)==b'{}'
        try: write(f,b'overwrite')
        except FileExistsError: pass
        else: raise AssertionError('Overwrite accepted')
        link=base/'link';link.symlink_to(f)
        try: read(link)
        except ValueError: pass
        else: raise AssertionError('Symlink accepted')
        src,dst=base/'src',base/'dst';src.mkdir();dst.mkdir()
        try: no_replace(src,dst)
        except FileExistsError: pass
        else: raise AssertionError('Directory overwrite accepted')
        dst.rmdir();no_replace(src,dst);assert dst.is_dir() and not src.exists()
    try: parse('{"x":1,"x":2}')
    except ValueError: pass
    else: raise AssertionError('Duplicate JSON accepted')
    print('PASS synthetic private-stage validation; no audio heard or approved')


if __name__=='__main__':
    main()
