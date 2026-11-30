"""Collection-board editions: one table of measurements → plate specs + app layout JSON.
Coordinates are tile-local pixels of the supplied collection boards."""
import json, subprocess, os
U = '/root/.claude/uploads/0e0e8015-e123-5705-906f-69784b0336be/'
R = [(0, 378), (380, 719), (722, 1024)]; C = [(0, 512), (515, 1023), (1027, 1536)]
FAM = ['sb', 'rs', 'np', 'ir', 'sa', 'us', 'if', 'ad', 'px']
FDIR = {'sb': 'scrapbook', 'rs': 'record-store', 'np': 'national-park', 'ir': 'italian-riviera', 'sa': 'space-age', 'us': 'americana', 'if': 'indie-film', 'ad': 'art-deco', 'px': 'pixel-adventure'}
ED1 = {'sb': 'sb-notebook', 'rs': 'rs-sidea', 'np': 'np-campfire', 'ir': 'ir-amalfi', 'sa': 'sa-cosmic', 'us': 'us-diner', 'if': 'if-frames', 'ad': 'ad-golden', 'px': 'px-cozy'}
ED2 = {'sb': 'sb-longway', 'rs': 'rs-afterhours', 'np': 'np-outdoors', 'ir': 'ir-postcards', 'sa': 'sa-future77', 'us': 'us-sunset', 'if': 'if-quiet', 'ad': 'ad-emerald', 'px': 'px-player2'}

# Board 1: screen x0,x1 ; chips y ; score box ; tier box ; score/tier mode ; button row y0,y1 ; split x of buttons
B1 = {
 'sb': dict(sx=(226, 497), chip_y=(104, 124), score=(320, 280, 402, 306), tier=(324, 306, 398, 324), mode='light', btn=(332, 370), split=362),
 'rs': dict(sx=(220, 498), chip_y=(102, 124), score=(313, 213, 400, 236), tier=(318, 238, 396, 257), mode='dark', btn=(322, 362), split=360),
 'np': dict(sx=(226, 490), chip_y=(102, 124), score=(340, 268, 414, 291), tier=(323, 292, 399, 309), mode='light', btn=(327, 365), split=363),
 'ir': dict(sx=(227, 497), chip_y=(94, 113), score=(320, 248, 406, 273), tier=(325, 274, 401, 290), mode='dark', btn=(295, 332), split=366),
 'sa': dict(sx=(214, 492), chip_y=(93, 114), score=(307, 203, 400, 231), tier=(311, 234, 397, 253), mode='light', btn=(280, 325), split=358),
 'us': dict(sx=(220, 492), chip_y=(95, 117), score=(312, 203, 402, 231), tier=(314, 234, 399, 251), mode='light', btn=(280, 322), split=361),
 'if': dict(sx=(226, 497), chip_y=(88, 108), score=(347, 197, 418, 221), tier=(332, 221, 406, 236), mode='light', btn=(252, 289), split=366),
 'ad': dict(sx=(215, 494), chip_y=(88, 108), score=(306, 170, 400, 200), tier=(311, 203, 396, 221), mode='light', btn=(242, 285), split=357),
 'px': dict(sx=(216, 492), chip_y=(88, 108), score=(327, 223, 404, 246), tier=(328, 243, 399, 259), mode='dark', btn=(265, 300), split=360),
}
CHIP1 = (243, 328); CHIP2 = (419, 483)

# Board 2: screen box ; nav top ; score ; tier (incl. garbled lines) ; streak ; menu box ; menu mode ; nav label row ; text modes
B2 = {
 'sb': dict(box=(347, 27, 484, 363), nav=330, score=(380, 144, 459, 163), tier=[(382, 127, 452, 141), (390, 162, 442, 174)], tmode='light', streak=(376, 208, 457, 224), smode='light', menu=(384, 240, 446, 316), mmode='dark', navl=(356, 346, 475, 358), nmode='light'),
 'rs': dict(box=(338, 25, 481, 358), nav=327, score=(369, 141, 437, 159), tier=[(371, 127, 437, 139), (378, 160, 428, 173)], tmode='light', streak=(366, 202, 437, 216), smode='light', menu=(372, 232, 441, 309), mmode='light', navl=(346, 342, 467, 352), nmode='light'),
 'np': dict(box=(343, 30, 487, 363), nav=330, score=(375, 146, 456, 164), tier=[(383, 166, 439, 178)], tmode='light', streak=(373, 207, 452, 223), smode='light', menu=(382, 239, 436, 313), mmode='dark', navl=(353, 349, 475, 358), nmode='light'),
 'ir': dict(box=(360, 18, 487, 330), nav=302, score=(388, 136, 467, 154), tier=[(396, 154, 450, 166)], tmode='dark', streak=(385, 189, 452, 204), smode='light', menu=(394, 217, 449, 289), mmode='dark', navl=(370, 316, 477, 324), nmode='dark'),
 'sa': dict(box=(351, 18, 478, 330), nav=300, score=(379, 131, 459, 149), tier=[(384, 151, 443, 163)], tmode='light', streak=(376, 189, 452, 204), smode='light', menu=(384, 217, 439, 289), mmode='light', navl=(361, 314, 468, 323), nmode='light'),
 'us': dict(box=(352, 18, 478, 330), nav=300, score=(380, 131, 459, 149), tier=[(386, 151, 442, 163)], tmode='light', streak=(376, 189, 454, 204), smode='light', menu=(384, 219, 439, 291), mmode='dark', navl=(358, 314, 475, 324), nmode='light'),
 'if': dict(box=(360, 13, 485, 295), nav=270, score=(390, 127, 464, 146), tier=[(396, 146, 449, 158)], tmode='light', streak=(385, 181, 459, 194), smode='light', menu=(392, 206, 453, 264), mmode='dark', navl=(370, 284, 475, 291), nmode='light'),
 'ad': dict(box=(348, 13, 476, 295), nav=268, score=(376, 126, 452, 144), tier=[(383, 145, 437, 156)], tmode='light', streak=(371, 174, 437, 188), smode='light', menu=(377, 196, 441, 259), mmode='light', navl=(356, 282, 465, 290), nmode='light'),
 'px': dict(box=(358, 25, 477, 295), nav=263, score=(385, 122, 457, 138), tier=[(388, 137, 442, 148)], tmode='light', streak=(378, 161, 454, 176), smode='light', menu=(392, 187, 459, 253), mmode='dark', navl=(365, 282, 475, 289), nmode='light'),
}
MENU = {'px': ['Log a Heart', 'Quests', 'Rewards', 'Meals']}
K = 3
layout = {}
specs = {}
for b, (img, table) in {'1': ('721c6344', B1), '2': ('5d986462', B2)}.items():
    for f, d in table.items():
        i = FAM.index(f); r, c = divmod(i, 3); tx, ty = C[c][0], R[r][0]; th = R[r][1] - ty
        eid = (ED1 if b == '1' else ED2)[f]
        out = f"/home/user/together/public/themes/{FDIR[f]}/plates"
        if b == '1':
            sx0, sx1 = d['sx']; top = 36; box = [tx + sx0, ty, tx + sx1, ty + th]
            L = lambda x0, y0, x1, y1: [x0 - sx0, y0, x1 - sx0, y1]
            cy0, cy1 = d['chip_y']
            erase = [{'box': L(CHIP1[0], cy0, CHIP1[1], cy1), 'mode': 'dark', 'pad': 1}, {'box': L(CHIP2[0], cy0, CHIP2[1], cy1), 'mode': 'dark', 'pad': 1},
                     {'box': L(*d['score']), 'mode': d['mode'], 'pad': 1}, {'box': L(*d['tier']), 'mode': d['mode'], 'pad': 1}]
            plates = [{'name': f'{eid}-main', 'y': [top, th], 'upscale': K, 'erase': erase}]
            o = lambda x0, y0, x1, y1: [x0 - sx0, y0 - top, x1 - x0, y1 - y0]
            layout[eid] = {'board': 1, 'w': sx1 - sx0, 'h': th - top, 'src': f'themes/{FDIR[f]}/plates/{eid}-main.webp',
                           'chip1': o(CHIP1[0], cy0, CHIP1[1], cy1), 'chip2': o(CHIP2[0], cy0, CHIP2[1], cy1),
                           'score': o(*d['score']), 'tier': o(*d['tier']), 'mode': d['mode'],
                           'btnL': o(sx0 + 14, d['btn'][0], d['split'] - 3, d['btn'][1]), 'btnR': o(d['split'] + 3, d['btn'][0], sx1 - 14, d['btn'][1]),
                           'gear': o(sx1 - 46, 52, sx1 - 14, 84)}
        else:
            x0, y0, x1, y1 = d['box']; top = y0 + 18; box = [tx + x0, ty, tx + x1, ty + th]
            L = lambda a, b_, c_, d_: [a - x0, b_, c_ - x0, d_]
            erase = [{'box': L(*d['score']), 'mode': d['tmode'], 'pad': 1}] + [{'box': L(*t), 'mode': d['tmode'], 'pad': 1} for t in d['tier']] + \
                    [{'box': L(*d['streak']), 'mode': d['smode'], 'pad': 1}, {'box': L(*d['menu']), 'mode': d['mmode'], 'pad': 1}, {'box': L(*d['navl']), 'mode': d['nmode'], 'pad': 1}]
            plates = [{'name': f'{eid}-main', 'y': [top, d['nav']], 'upscale': K, 'erase': erase},
                      {'name': f'{eid}-nav', 'y': [d['nav'], y1], 'upscale': K, 'erase': erase}]
            o = lambda a, b_, c_, d_: [a - x0, b_ - top, c_ - a, d_ - b_]
            on = lambda a, b_, c_, d_: [a - x0, b_ - d['nav'], c_ - a, d_ - b_]
            mx0, my0, mx1, my1 = d['menu']
            layout[eid] = {'board': 2, 'w': x1 - x0, 'h': d['nav'] - top, 'navH': y1 - d['nav'], 'src': f'themes/{FDIR[f]}/plates/{eid}-main.webp', 'nav': f'themes/{FDIR[f]}/plates/{eid}-nav.webp',
                           'score': o(*d['score']), 'tier': o(*d['tier'][0]), 'streak': o(*d['streak']), 'menu': o(*d['menu']), 'navl': on(*d['navl']),
                           'tmode': d['tmode'], 'smode': d['smode'], 'mmode': d['mmode'], 'nmode': d['nmode'], 'menuLabels': MENU.get(f, ['Log a Heart', 'Chores', 'Groceries', 'Meals']),
                           'gear': o(x1 - 26, top + 14, x1 - 6, top + 34)}
        specs.setdefault((img, out), []).append({'box': box, 'plates': plates})

for (img, out), screens in specs.items():
    for sc in screens:
        p = f'/tmp/board-spec-{os.path.basename(sc["plates"][0]["name"])}.json'
        json.dump({'source': U + img + '-image.png', 'out': out, 'screens': [sc]}, open(p, 'w'))
        subprocess.run(['python3', '/home/user/together/tools/plates.py', p], check=True, capture_output=True)
json.dump(layout, open('/home/user/together/src/themes/plates/boards.json', 'w'), indent=1)
print(len(layout), 'editions')
