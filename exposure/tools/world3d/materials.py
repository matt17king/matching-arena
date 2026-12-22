# Every material in the 3D world. Blender lights the rooms with these and the page draws them, so there is one list.
# tex: a set in public/world3d/tex · s: how many metres one tile covers · color: tint (or the colour, with no tex) · n: strength of the relief
# rough, metal, coat, sheen · emit + e: glows, how strongly · img: one picture (public/world3d/img) · glass: how clear · ds: seen from both sides
M = {
  # wood
  'walnut': dict(tex='walnut', s=1.5, n=.35, rough=1, color='#dfe6ee', gain=1.12), 'walnut_lt': dict(tex='walnut', s=1.5, n=.35, rough=.95, color='#f3e6d8', gain=1.55), 'walnut_dk': dict(tex='walnut', s=1.5, n=.35, rough=.95, color='#aaa8ac'),
  'oak': dict(tex='oak', s=2.4, n=.5, rough=1), 'darkwood': dict(tex='darkwood', s=2.6, n=.5, rough=.95), 'greywood': dict(tex='greywood', s=2.6, n=.5, rough=1),
  'deck': dict(tex='deck', s=1.05, n=.8, rough=1), 'teak': dict(tex='teak', s=.9, n=.6, rough=.62),
  # stone
  'calacatta': dict(tex='calacatta', s=2.6, rough=.16, coat=.4), 'marquina': dict(tex='marquina', s=2.2, rough=.12, coat=.5), 'travertine': dict(tex='travertine', s=2.4, n=.5, rough=.55),
  'concrete': dict(tex='concrete', s=4, n=.25, rough=1, color='#6a6764'), 'concrete_lt': dict(tex='concrete', s=2, n=.4, rough=.85, color='#b8b5b0', flat=1), 'plaster': dict(tex='concrete', s=3, n=.3, rough=.9, color='#efe9e1', flat=1),
  'paving': dict(tex='paving', s=3.2, n=.7, rough=1), 'asphalt': dict(tex='asphalt', s=5, n=.55, rough=1), 'stone': dict(tex='stone', s=3, n=.6, rough=1), 'stone_flat': dict(tex='concrete', s=2, n=.4, rough=.8, color='#dccfbc', flat=1),
  'calacatta_fl': dict(tex='calacatta', s=2.6, rough=.12, coat=.6),
  'concrete_dk': dict(tex='concrete', s=2, n=.4, rough=.85, color='#55555a', flat=1),
  # soft
  'leather_esp': dict(tex='leather', s=.55, n=.55, rough=.95, color='#3a2925'), 'leather_tan': dict(tex='leather', s=.5, n=.5, rough=.95, color='#a9672f'), 'leather_cream': dict(tex='leather', s=.55, n=.35, rough=1, color='#e6dac6'),
  'leather_brn': dict(tex='leather', s=.5, n=.55, rough=.9, color='#5d4031'), 'leather_blk': dict(tex='leather', s=.5, n=.5, rough=.95, color='#1a1919'), 'leather_red': dict(tex='leather', s=.4, n=.35, rough=.72, color='#8d1218'), 'leather_bag': dict(tex='leather', s=.5, n=.6, rough=.95, color='#5f3a29'),
  'linen_grey': dict(tex='linen', s=.34, n=.6, rough=.92, color='#a89d92', sheen=.4), 'linen_dk': dict(tex='linen', s=.34, n=.6, rough=.92, color='#625a55', sheen=.4), 'linen_cream': dict(tex='linen', s=.34, n=.5, rough=.92, color='#e9dfcd', sheen=.3), 'linen_white': dict(tex='linen', s=.34, n=.5, rough=.92, color='#f6f3ee', sheen=.3),
  'linen_navy': dict(tex='linen', s=.34, n=.6, rough=.92, color='#1c2550', sheen=.5), 'knit_grey': dict(tex='linen', s=.6, n=1, rough=.95, color='#8d8378', sheen=.6), 'cloth_blk': dict(tex='linen', s=.25, n=.4, rough=.92, color='#1b1b1e', sheen=.4), 'cloth_navy': dict(tex='linen', s=.25, n=.4, rough=.9, color='#1a2038', sheen=.4),
  'cloth_white': dict(tex='linen', s=.25, n=.4, rough=.9, color='#efece6', sheen=.3), 'cloth_beige': dict(tex='linen', s=.25, n=.4, rough=.92, color='#a98d6e', sheen=.4), 'cloth_grey': dict(tex='linen', s=.25, n=.4, rough=.92, color='#77787a', sheen=.4), 'cloth_char': dict(tex='linen', s=.25, n=.4, rough=.92, color='#3b3d42', sheen=.4),
  'cloth_green': dict(tex='linen', s=.25, n=.4, rough=.92, color='#5e6654', sheen=.4), 'cloth_blue': dict(tex='linen', s=.25, n=.4, rough=.92, color='#5d7190', sheen=.4), 'towel': dict(tex='pile', s=.4, n=1, rough=.96, color='#fbf9f6', sheen=.4),
  'rug': dict(tex='rug', s=1.86, n=.9, rough=.95, sheen=.5), 'carpet': dict(tex='pile', s=.7, n=1, rough=.96, color='#38363a', sheen=.4), 'carpet_jet': dict(tex='pile', s=.7, n=1, rough=.96, color='#34363b', sheen=.4), 'rubber': dict(tex='rubber', s=2, n=.9, rough=.7),
  # metal
  'black_metal': dict(color='#17171a', rough=.38, metal=.65), 'gunmetal': dict(color='#50525a', rough=.34, metal=.9), 'alu_frame': dict(color='#5a5d63', rough=.42, metal=.7), 'steel': dict(color='#c6c8cc', rough=.2, metal=1), 'chrome': dict(color='#e8eaee', rough=.06, metal=1), 'brushed': dict(color='#b4b6ba', rough=.36, metal=1),
  'brass': dict(color='#c79a58', rough=.24, metal=1), 'brass_dk': dict(color='#7d5c38', rough=.34, metal=1), 'bronze': dict(color='#8a5a3c', rough=.3, metal=1), 'copper': dict(color='#b06a42', rough=.24, metal=1), 'gold': dict(color='#e8b04a', rough=.17, metal=1), 'silver': dict(color='#dcdee2', rough=.12, metal=1), 'silver_worn': dict(color='#c4c6ca', rough=.27, metal=1),
  # plain
  'black': dict(color='#101012', rough=.42), 'black_matte': dict(color='#141416', rough=.8), 'black_gloss': dict(color='#050507', rough=.08, coat=1), 'white': dict(color='#efeeea', rough=.45), 'white_gloss': dict(color='#f2f2f0', rough=.12, coat=1), 'cream': dict(color='#e8dfd0', rough=.6), 'cream_wall': dict(color='#ece3d5', rough=.62), 'grey': dict(color='#77777a', rough=.5), 'dark': dict(color='#26262a', rough=.55),
  'paper': dict(color='#ece7dd', rough=.85), 'rubber_blk': dict(color='#161617', rough=.72), 'rubber_white': dict(color='#f0eee9', rough=.6), 'red': dict(color='#c01820', rough=.4), 'red_gloss': dict(color='#b3121a', rough=.16, coat=1), 'orange': dict(color='#e2491f', rough=.45), 'blue': dict(color='#23409c', rough=.45), 'yellow': dict(color='#f0c412', rough=.25, coat=.8), 'green': dict(color='#0f6b45', rough=.4), 'tan': dict(color='#b08a5e', rough=.6), 'lime': dict(color='#cfe332', rough=.7), 'ceramic': dict(color='#cfc6ba', rough=.5), 'ceramic_dk': dict(color='#3a3330', rough=.4), 'wood_ball': dict(tex='leather', s=.3, n=.8, rough=.95, color='#824a30'),
  'led_flood': dict(color='#ffffff', emit='#fff6e6', e=5),
  'bag_blk': dict(color='#26262b', rough=.5),
  'paint_car': dict(color='#8f8d8f', rough=.3, metal=.7, coat=1), 'paint_car2': dict(color='#b9bbbf', rough=.3, metal=.6, coat=1), 'carbon': dict(color='#1b1b1e', rough=.3, metal=.3, coat=1), 'glass_car': dict(color='#07080a', rough=.04, coat=1), 'tyre': dict(color='#121214', rough=.78), 'rim': dict(color='#2c2b2e', rough=.3, metal=.9), 'red_lamp': dict(color='#3a0306', emit='#ff1a1a', e=3), 'head_lamp': dict(color='#d8e4ee', emit='#eef5ff', e=7), 'slat': dict(tex='walnut', s=1.5, n=.35, rough=.9, color='#cfd2d8'),
  # light
  'led_warm': dict(color='#000000', emit='#ffcf96', e=14), 'led_soft': dict(color='#000000', emit='#ffd9ac', e=6), 'led_white': dict(color='#000000', emit='#fff1e0', e=16), 'bulb': dict(color='#000000', emit='#ffd8a8', e=22), 'ember': dict(color='#1a0a05', emit='#ff5a14', e=3, rough=.9), 'win_warm': dict(color='#1a1410', emit='#ffc27a', e=2.2),
  'skycard': dict(color='#000000', emit='#d9e6f7', e=4), 'skycard_dawn': dict(color='#000000', emit='#ffd9b0', e=5),
  # clear
  'glass': dict(glass=.06, color='#dfe8e6', rough=.03), 'glass_edge': dict(glass=.35, color='#9fc4b8', rough=.05), 'glass_dk': dict(glass=.62, color='#0d0f12', rough=.04), 'glass_win': dict(glass=.035, color='#e8f0f4', rough=.02), 'whisky': dict(glass=.7, color='#b4540f', rough=.05),
  'glass_tint': dict(glass=.12, color='#3a2c22', rough=.03),
  'silver_dk': dict(color='#8c8f96', rough=.24, metal=1), 'emerald': dict(color='#12603c', rough=.18, metal=.75), 'enamel': dict(color='#0e7a3a', rough=.12, coat=1),
  'wire': dict(tex='mesh', s=.6, glass=.34, wire=1, color='#1a1b1e', rough=.5), 'glass_rail': dict(glass=.07, color='#d6e6e4', rough=.03),
  # green things
  'leaf': dict(color='#4e6b36', rough=.55, ds=1), 'leaf_dk': dict(color='#2f4a26', rough=.5, ds=1), 'olive': dict(color='#7c8a63', rough=.6, ds=1), 'olive_dk': dict(color='#56653f', rough=.6, ds=1), 'palm': dict(color='#5d7a30', rough=.45, ds=1), 'bark': dict(tex='bark', s=.6, n=1.2, rough=.9), 'soil': dict(color='#2a2019', rough=.95), 'grass': dict(tex='grass', s=2.5, n=1, rough=.95), 'log': dict(tex='bark', s=.3, n=1.4, rough=.95, color='#6a5040'),
  # ground
  'court': dict(tex='turf', s=1.6, n=.8, rough=.9, color='#1f57b4', sheen=.3), 'court_line': dict(color='#eef1f4', rough=.8), 'paint_gold': dict(color='#b8965a', rough=.35, metal=.4), 'line_white': dict(color='#c9cacc', rough=.6), 'line_yellow': dict(color='#b99a3c', rough=.6),
}
