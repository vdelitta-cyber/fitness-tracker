// Vaste gegevens: spieren, oefeningen, programma, blokweken en tekeningen.
// De oefening-id's zijn dezelfde als in de oude app, zodat oude logs blijven kloppen.

export const SPIER = {
  borst: 'Borst', bovenrug: 'Bovenrug', lats: 'Lats', zij: 'Zijschouder', achter: 'Achterschouder', biceps: 'Biceps',
  triceps: 'Triceps', quads: 'Quads', hams: 'Hamstrings', billen: 'Billen', kuiten: 'Kuiten', buik: 'Buik',
};

// id, naam, spier (telt als hele set), hulpspieren (halve set), tekening, samengesteld (1 is lange rust), gewichtsstap, label
const RIJ = [
  ['chest_barbell_bench_press', 'Barbell bench press', 'borst', 'triceps', 13, 1, 2.5],
  ['chest_incline_bench_press', 'Incline bench press', 'borst', 'triceps', 13, 1, 2.5],
  ['chest_dumbbell_bench_press', 'Dumbbell bench press', 'borst', 'triceps', 5, 1, 2],
  ['chest_machine_chest_press', 'Machine chest press', 'borst', 'triceps', 15, 1, 5],
  ['chest_pec_fly', 'Pec deck', 'borst', '', 3, 0, 5],
  ['chest_cable_fly', 'Cable fly', 'borst', '', 6, 0, 2.5],
  ['chest_incline_dumbbell_press', 'Incline dumbbell press', 'borst', 'triceps', 1, 1, 2],
  ['chest_decline_bench_press', 'Decline bench press', 'borst', 'triceps', 13, 1, 2.5],
  ['chest_chest_press_machine', 'Chest press machine', 'borst', 'triceps', 15, 1, 5],
  ['chest_push_ups', 'Push ups', 'borst', 'triceps', 7, 0, 2.5],
  ['chest_dumbbell_flyes', 'Dumbbell flyes', 'borst', '', 5, 0, 2],
  ['chest_smith_machine_bench', 'Smith machine bench', 'borst', 'triceps', 13, 1, 2.5],
  ['chest_hammer_strength_press', 'Hammer strength press', 'borst', 'triceps', 15, 1, 5],
  ['chest_plate_loaded_chest_press', 'Plate loaded chest press', 'borst', 'triceps', 15, 1, 5],
  ['chest_close_grip_bench_press', 'Close grip bench press', 'triceps', 'borst', 13, 1, 2.5],
  ['chest_incline_cable_fly', 'Incline cable fly', 'borst', '', 6, 0, 2.5],
  ['chest_decline_dumbbell_press', 'Decline dumbbell press', 'borst', 'triceps', 5, 1, 2],
  ['chest_diamond_push_ups', 'Diamond push ups', 'triceps', 'borst', 7, 0, 2.5],
  ['chest_dips_chest_focus', 'Dips, borst', 'borst', 'triceps', 7, 1, 2.5],
  ['chest_landmine_press', 'Landmine press', 'borst', 'triceps', 7, 1, 2.5],
  ['chest_floor_press', 'Floor press', 'borst', 'triceps', 13, 1, 2.5],
  ['chest_svend_press', 'Svend press', 'borst', '', 5, 0, 2.5],
  ['chest_pullover', 'Dumbbell pullover', 'lats', 'borst', 5, 0, 2],
  ['chest_single_arm_cable_fly', 'Cable fly één arm', 'borst', '', 6, 0, 2.5],
  ['chest_incline_smith_machine_press', 'Incline smith machine press', 'borst', 'triceps', 1, 1, 2.5],

  ['back_lat_pulldown', 'Lat pulldown', 'lats', 'biceps,bovenrug', 0, 1, 2.5],
  ['back_seated_row', 'Seated row', 'bovenrug', 'lats,biceps,achter', 2, 1, 2.5],
  ['back_barbell_row', 'Barbell row', 'bovenrug', 'lats,biceps,achter', 13, 1, 2.5],
  ['back_chest_supported_row', 'Chest supported row', 'bovenrug', 'lats,biceps,achter', 1, 1, 2.5],
  ['back_single_arm_cable_row', 'Cable row één arm', 'lats', 'bovenrug,biceps', 2, 0, 2.5],
  ['back_pull_ups', 'Pull ups', 'lats', 'biceps,bovenrug', 0, 1, 2.5],
  ['back_assisted_pull_ups', 'Assisted pull ups', 'lats', 'biceps,bovenrug', 0, 1, 5],
  ['back_t_bar_row', 'T-bar row', 'bovenrug', 'lats,biceps,achter', 7, 1, 2.5],
  ['back_machine_row', 'Machine row', 'bovenrug', 'lats,biceps,achter', 15, 1, 5],
  ['back_pendulum_row', 'Pendulum row', 'bovenrug', 'lats,biceps,achter', 7, 1, 2.5],
  ['back_rack_pulls', 'Rack pulls', 'bovenrug', 'billen,hams', 13, 1, 5],
  ['back_barbell_deadlift', 'Barbell deadlift', 'hams', 'billen,bovenrug', 13, 1, 5],
  ['back_romanian_deadlift', 'Romanian deadlift', 'hams', 'billen', 13, 1, 5],
  ['back_single_arm_lat_pulldown', 'Lat pulldown één arm', 'lats', 'biceps', 0, 0, 2.5],
  ['back_cable_row', 'Cable row', 'bovenrug', 'lats,biceps,achter', 2, 1, 2.5],
  ['back_inverted_rows', 'Inverted rows', 'bovenrug', 'lats,biceps', 13, 0, 2.5],
  ['back_wide_grip_lat_pulldown', 'Wide grip lat pulldown', 'lats', 'biceps,bovenrug', 0, 1, 2.5],
  ['back_close_grip_lat_pulldown', 'Close grip lat pulldown', 'lats', 'biceps,bovenrug', 0, 1, 2.5],
  ['back_straight_arm_pulldown', 'Straight arm pulldown', 'lats', '', 8, 0, 2.5],
  ['back_single_arm_dumbbell_row', 'Dumbbell row één arm', 'lats', 'bovenrug,biceps', 5, 1, 2],
  ['back_meadows_row', 'Meadows row', 'bovenrug', 'lats,biceps', 7, 1, 2.5],
  ['back_reverse_grip_barbell_row', 'Reverse grip barbell row', 'lats', 'bovenrug,biceps', 13, 1, 2.5],
  ['back_hyperextensions', 'Hyperextensions', 'hams', 'billen', 1, 0, 2.5],
  ['back_good_mornings', 'Good mornings', 'hams', 'billen', 13, 1, 2.5],
  ['back_face_pulls', 'Face pulls, rug', 'achter', 'bovenrug', 8, 0, 2.5],
  ['back_kroc_rows', 'Kroc rows', 'lats', 'bovenrug,biceps', 5, 1, 2],

  ['legs_hack_squat', 'Hack squat', 'quads', 'billen', 10, 1, 5],
  ['legs_leg_press', 'Leg press', 'quads', 'billen', 10, 1, 10],
  ['legs_leg_extension', 'Leg extension', 'quads', '', 11, 0, 5],
  ['legs_leg_curl', 'Leg curl', 'hams', '', 12, 0, 5],
  ['legs_barbell_squat', 'Barbell squat', 'quads', 'billen', 13, 1, 2.5],
  ['legs_dumbbell_lunges', 'Dumbbell lunges', 'billen', 'quads', 5, 1, 2],
  ['legs_leg_extension_machine', 'Leg extension machine', 'quads', '', 11, 0, 5],
  ['legs_lying_leg_curl', 'Lying leg curl', 'hams', '', 12, 0, 5],
  ['legs_smith_machine_squat', 'Smith machine squat', 'quads', 'billen', 13, 1, 5],
  ['legs_bulgarian_split_squat', 'Bulgarian split squat', 'quads', 'billen', 5, 1, 2],
  ['legs_pendulum_squat', 'Pendulum squat', 'quads', 'billen', 10, 1, 5],
  ['legs_v_squat', 'V-squat', 'quads', 'billen', 10, 1, 5],
  ['legs_calf_raises', 'Calf raise', 'kuiten', '', 14, 0, 5],
  ['legs_hip_thrust', 'Hip thrust', 'billen', 'hams', 13, 1, 5],
  ['legs_seated_leg_curl', 'Seated leg curl', 'hams', '', 12, 0, 5],
  ['legs_front_squat', 'Front squat', 'quads', 'billen', 13, 1, 2.5],
  ['legs_walking_lunges', 'Walking lunges', 'billen', 'quads', 5, 1, 2],
  ['legs_goblet_squat', 'Goblet squat', 'quads', 'billen', 5, 1, 2],
  ['legs_standing_calf_raise', 'Standing calf raise', 'kuiten', '', 14, 0, 5],
  ['legs_seated_calf_raise', 'Seated calf raise', 'kuiten', '', 14, 0, 5],
  ['legs_glute_bridge', 'Glute bridge', 'billen', 'hams', 13, 1, 5],
  ['legs_step_ups', 'Step ups', 'billen', 'quads', 5, 0, 2],
  ['legs_sissy_squat', 'Sissy squat', 'quads', '', 11, 0, 2.5],
  ['legs_belt_squat', 'Belt squat', 'quads', 'billen', 10, 1, 5],
  ['legs_nordic_curl', 'Nordic curl', 'hams', '', 12, 0, 2.5],

  ['shoulders_military_press', 'Military press', '', 'zij,triceps', 13, 1, 2.5, 'Voorschouder'],
  ['shoulders_lateral_raises', 'Lateral raise', 'zij', '', 5, 0, 1],
  ['shoulders_front_raises', 'Front raises', '', '', 5, 0, 1, 'Voorschouder'],
  ['shoulders_machine_shoulder_press', 'Machine shoulder press', '', 'zij,triceps', 15, 1, 5, 'Voorschouder'],
  ['shoulders_dumbbell_shoulder_press', 'Dumbbell shoulder press', '', 'zij,triceps', 5, 1, 2, 'Voorschouder'],
  ['shoulders_pike_push_ups', 'Pike push ups', '', 'zij,triceps', 7, 0, 2.5, 'Voorschouder'],
  ['shoulders_plate_loaded_shoulder_press', 'Plate loaded shoulder press', '', 'zij,triceps', 15, 1, 5, 'Voorschouder'],
  ['shoulders_shoulder_press_machine', 'Shoulder press machine', '', 'zij,triceps', 15, 1, 5, 'Voorschouder'],
  ['shoulders_upright_rows', 'Upright rows', 'zij', 'bovenrug', 13, 0, 2.5],
  ['shoulders_cable_lateral_raises', 'Cable lateral raise', 'zij', '', 2, 0, 1.25],
  ['shoulders_arnold_press', 'Arnold press', '', 'zij,triceps', 5, 1, 2, 'Voorschouder'],
  ['shoulders_seated_dumbbell_press', 'Seated dumbbell press', '', 'zij,triceps', 5, 1, 2, 'Voorschouder'],
  ['shoulders_smith_machine_shoulder_press', 'Smith machine shoulder press', '', 'zij,triceps', 13, 1, 2.5, 'Voorschouder'],
  ['shoulders_cable_front_raise', 'Cable front raise', '', '', 2, 0, 1.25, 'Voorschouder'],
  ['shoulders_reverse_pec_deck', 'Rear delt fly', 'achter', 'bovenrug', 3, 0, 2.5],
  ['shoulders_bent_over_rear_delt_raise', 'Bent over rear delt raise', 'achter', 'bovenrug', 5, 0, 1],
  ['shoulders_face_pulls', 'Face pulls', 'achter', 'bovenrug', 8, 0, 2.5],
  ['shoulders_cable_rear_delt_fly', 'Cable rear delt fly', 'achter', 'bovenrug', 6, 0, 1.25],
  ['shoulders_landmine_lateral_raise', 'Landmine lateral raise', 'zij', '', 7, 0, 1.25],
  ['shoulders_behind_the_neck_press', 'Behind the neck press', '', 'zij,triceps', 13, 1, 2.5, 'Voorschouder'],
  ['shoulders_single_arm_dumbbell_press', 'Dumbbell press één arm', '', 'zij,triceps', 5, 1, 2, 'Voorschouder'],
  ['shoulders_dumbbell_shrugs', 'Dumbbell shrugs', 'bovenrug', '', 5, 0, 2],
  ['shoulders_barbell_shrugs', 'Barbell shrugs', 'bovenrug', '', 13, 0, 5],
  ['shoulders_egyptian_lateral_raise', 'Egyptian lateral raise', 'zij', '', 2, 0, 1.25],
  ['shoulders_y_raises', 'Y raises', 'bovenrug', 'zij', 5, 0, 1],
  ['shoulders_external_rotation', 'External rotation', '', 'achter', 9, 0, 1.25, 'Schouder'],

  ['biceps_barbell_curls', 'Barbell curl', 'biceps', '', 4, 0, 2.5],
  ['biceps_dumbbell_curls', 'Dumbbell curl', 'biceps', '', 5, 0, 1],
  ['biceps_preacher_curls', 'Preacher curl', 'biceps', '', 4, 0, 2.5],
  ['biceps_cable_curls', 'Cable curl', 'biceps', '', 4, 0, 2.5],
  ['biceps_hammer_curls', 'Hammer curl', 'biceps', '', 5, 0, 1],
  ['biceps_ez_bar_curls', 'EZ bar curl', 'biceps', '', 4, 0, 2.5],
  ['biceps_concentration_curls', 'Concentration curl', 'biceps', '', 5, 0, 1],
  ['biceps_incline_dumbbell_curls', 'Incline dumbbell curl', 'biceps', '', 5, 0, 1],
  ['biceps_spider_curls', 'Spider curl', 'biceps', '', 4, 0, 2.5],
  ['biceps_cable_hammer_curls', 'Cable hammer curl', 'biceps', '', 8, 0, 2.5],
  ['biceps_reverse_curls', 'Reverse curl', 'biceps', '', 4, 0, 2.5],
  ['biceps_21s', '21s', 'biceps', '', 4, 0, 2.5],
  ['biceps_zottman_curls', 'Zottman curl', 'biceps', '', 5, 0, 1],
  ['biceps_cross_body_hammer_curls', 'Cross body hammer curl', 'biceps', '', 5, 0, 1],

  ['triceps_tricep_dips', 'Dips, triceps', 'triceps', 'borst', 7, 1, 2.5],
  ['triceps_rope_extensions', 'Rope extensions', 'triceps', '', 8, 0, 2.5],
  ['triceps_pushdowns', 'Triceps pushdown', 'triceps', '', 8, 0, 2.5],
  ['triceps_overhead_extensions', 'Overhead extensions', 'triceps', '', 8, 0, 2.5],
  ['triceps_machine', 'Triceps machine', 'triceps', '', 15, 0, 5],
  ['triceps_skull_crushers', 'Skull crushers', 'triceps', '', 4, 0, 2.5],
  ['triceps_dips_machine', 'Dips machine', 'triceps', 'borst', 15, 1, 5],
  ['triceps_single_arm_pushdown', 'Pushdown één arm', 'triceps', '', 2, 0, 1.25],
  ['triceps_bench_dips', 'Bench dips', 'triceps', '', 7, 0, 2.5],
  ['triceps_jm_press', 'JM press', 'triceps', 'borst', 13, 1, 2.5],
  ['triceps_kickbacks', 'Kickbacks', 'triceps', '', 5, 0, 1],

  ['abs_cable_crunch', 'Cable crunch', 'buik', '', 8, 0, 2.5],
  ['abs_machine_crunch', 'Machine crunch', 'buik', '', 15, 0, 5],
  ['abs_hanging_leg_raise', 'Hanging leg raise', 'buik', '', 0, 0, 1],
  ['abs_ab_wheel', 'Ab wheel', 'buik', '', 5, 0, 1],
];

export const OEFENING = {};
for (const [id, n, m, h, teken, groot, stap, tag] of RIJ) {
  OEFENING[id] = { id, n, m, h: h ? h.split(',') : [], teken, rust: groot ? 150 : 75, stap, tag: tag || SPIER[m] };
}

// Presses en pushdowns gaan nooit zwaarder dan 2 reps over.
export const MIN_RIR = new Set(['chest_incline_dumbbell_press', 'chest_landmine_press', 'chest_machine_chest_press', 'triceps_pushdowns']);

export const SPLIT = { push: 'Push', pull: 'Pull', legs: 'Legs', upper: 'Upper', lower: 'Lower' };
export const WEEKSCHEMA = ['push', 'pull', 'legs', null, 'upper', 'lower', null]; // maandag eerst

// oefening, sets, reps van, reps tot, extra set in de zware weken
const P = (e, n, lo, hi, x) => ({ e, n, lo, hi, ...(x ? { x: 1 } : {}) });
export const PROGRAMMA = {
  push: [P('chest_incline_dumbbell_press', 3, 8, 12), P('chest_cable_fly', 3, 12, 15), P('chest_landmine_press', 2, 10, 12), P('shoulders_lateral_raises', 3, 12, 20, 1), P('triceps_pushdowns', 3, 12, 15)],
  pull: [P('back_chest_supported_row', 3, 8, 12, 1), P('back_lat_pulldown', 3, 8, 12), P('back_single_arm_cable_row', 2, 10, 12), P('shoulders_reverse_pec_deck', 3, 15, 20, 1), P('biceps_cable_curls', 3, 10, 15), P('shoulders_external_rotation', 2, 15, 20)],
  legs: [P('legs_leg_press', 3, 8, 12), P('back_romanian_deadlift', 3, 8, 10), P('legs_leg_extension', 3, 12, 15), P('legs_lying_leg_curl', 3, 10, 15), P('legs_calf_raises', 3, 10, 15)],
  upper: [P('chest_machine_chest_press', 3, 8, 12), P('back_lat_pulldown', 3, 10, 12), P('back_seated_row', 3, 10, 12), P('chest_pec_fly', 2, 12, 15), P('shoulders_lateral_raises', 3, 12, 20, 1), P('biceps_cable_curls', 3, 10, 15), P('triceps_pushdowns', 2, 12, 15), P('shoulders_external_rotation', 2, 15, 20)],
  lower: [P('legs_hack_squat', 3, 10, 12), P('legs_hip_thrust', 3, 8, 12), P('legs_seated_leg_curl', 3, 10, 15), P('legs_leg_extension', 2, 12, 15), P('legs_calf_raises', 3, 10, 15)],
};

export const BLOKSTART = '2026-12-21';
// RIR van, RIR tot, opdracht
export const BLOK = [
  [3, 3, 'Startgewichten bepalen en alles loggen.'],
  [2, 2, 'Herhalingen erbij.'],
  [2, 2, 'Herhalingen erbij.'],
  [1, 2, '1 set extra op je prioriteiten.'],
  [1, 2, '1 set extra op je prioriteiten.'],
  [4, 4, 'Deload. Halve sets en 10% lichter.'],
  [2, 2, 'Verder vanaf je niveau van week 5.'],
  [2, 2, 'Verder vanaf je niveau van week 5.'],
  [1, 2, 'Beste prestaties neerzetten.'],
  [1, 2, 'Beste prestaties neerzetten.'],
  [1, 2, 'Beste prestaties neerzetten.'],
  [4, 4, 'Deload en eindmeting.'],
];
export const EXTRA_WEKEN = [4, 5, 9, 10, 11];
export const DELOAD_WEKEN = [6, 12];
export const TEMPO = [0.1, 0.2]; // kg per week tijdens de bulk
// Dagdoelen: kcal op een trainingsdag en op een rustdag, en gram eiwit.
export const VOEDING = { train: 2980, rust: 2700, eiwit: 165 };

// Tekeningen van de apparaten: lijn met dikte, nog twee lijnen en een vulling, in een vlak van 165 bij 128.
export const TEKEN = [
  ['M82 0 V40 M82 44 C55 44 35 50 18 70 M82 44 C109 44 129 50 146 70', 7, '', 1, '', 1, ''],
  ['M30 92 L96 40 M64 66 V108 M36 108 H98', 9, 'M108 86 H148', 5, '', 1, 'M106 66 h9 v40 h-9 Z M141 66 h9 v40 h-9 Z'],
  ['M165 24 L98 58', 4, 'M98 58 L58 48 L70 96 Z', 6, 'M57 46 L70 97', 15, ''],
  ['M82 34 V108 M60 108 H104 M82 40 C56 40 34 52 26 80 M82 40 C108 40 130 52 138 80', 8, '', 1, '', 1, ''],
  ['M82 128 V80', 5, 'M20 58 L50 68 L68 54 H96 L114 68 L144 58', 9, 'M73 70 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0', 5, ''],
  ['M50 64 H115', 10, '', 1, '', 1, 'M24 36 h15 v56 h-15 Z M41 28 h17 v72 h-17 Z M107 28 h17 v72 h-17 Z M126 36 h15 v56 h-15 Z'],
  ['M4 6 L60 66 M161 6 L105 66', 4, 'M50 60 L72 80 M115 60 L93 80', 13, '', 1, ''],
  ['M22 106 L140 32', 7, 'M100 32 L122 68', 13, 'M116 24 L136 56', 9, 'M13 106 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0'],
  ['M82 0 V42', 5, 'M75 50 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0', 5, 'M79 60 L54 104 M85 60 L110 104', 10, 'M43 108 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0 M103 108 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0'],
  ['M28 10 V118', 9, 'M36 64 H88 M108 92 A40 40 0 0 0 108 38 M108 38 L106 54 M108 38 L122 46', 5, 'M88 50 V78', 13, 'M18 64 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0'],
  ['M24 112 L146 26', 6, 'M92 30 L122 74', 13, 'M14 76 L30 108 H72', 10, 'M126 40 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0'],
  ['M50 26 L62 74 H112', 11, 'M112 76 L128 106', 7, 'M70 82 V114 M48 114 H94', 8, 'M121 110 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0'],
  ['M22 70 H104 L134 82', 12, 'M44 78 V112 M96 78 V112 M134 80 L144 54', 7, '', 1, 'M134 46 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0'],
  ['M6 64 H159', 7, '', 1, '', 1, 'M28 26 h14 v76 h-14 Z M46 38 h9 v52 h-9 Z M123 26 h14 v76 h-14 Z M110 38 h9 v52 h-9 Z'],
  ['M16 114 H149', 7, 'M52 98 L104 80 L116 36', 12, 'M34 74 V32 M22 44 L34 30 L46 44', 6, 'M84 88 h52 v24 h-52 Z'],
  ['M50 22 V82 H94', 11, 'M62 88 V114 M40 114 H102', 8, 'M72 46 H126 M126 32 V60', 9, '']
];

// Lichaam: spier en vorm van de rechterhelft, de linkerhelft is gespiegeld.
export const VOORKANT = [
  ['', 'M0 47 L9 47 L12 60 L33 70 L0 73Z'],
  ['zij', 'M35 71 C53 70 61 84 57 104 C50 104 43 97 39 85Z'],
  ['borst', 'M2 77 L33 73 C40 85 43 98 38 108 C27 120 9 118 2 112Z'],
  ['biceps', 'M43 103 C50 108 56 108 59 110 C65 126 64 140 58 152 C50 151 45 140 43 124Z'],
  ['', 'M46 154 C52 158 59 158 63 155 C70 172 70 192 66 214 L57 214 C52 194 46 176 46 154Z M57 218 L66 218 C72 226 70 238 63 242 C57 238 55 228 57 218Z'],
  ['buik', 'M2 118 C10 122 18 122 23 118 L25 170 C20 190 10 200 2 204Z'],
  ['buik', 'M27 118 L38 112 C39 130 34 150 37 176 L28 184Z'],
  ['quads', 'M4 209 C18 202 28 193 38 183 C49 210 49 250 40 290 L16 292 C8 262 4 236 4 209Z'],
  ['kuiten', 'M15 303 L39 301 C46 324 42 352 34 384 L21 384 C14 356 11 328 15 303Z'],
  ['', 'M20 388 L35 388 L42 402 L17 402Z'],
];
export const ACHTERKANT = [
  ['bovenrug', 'M1 47 L9 47 L12 60 L33 70 L15 112 L1 134Z'],
  ['achter', 'M35 71 C53 70 61 84 57 104 C50 104 43 97 39 85Z'],
  ['lats', 'M34 78 L42 104 C40 128 34 146 24 158 L3 166 L3 138 L18 114Z'],
  ['triceps', 'M43 103 C50 108 56 108 59 110 C65 126 64 140 58 152 C50 151 45 140 43 124Z'],
  ['', 'M46 154 C52 158 59 158 63 155 C70 172 70 192 66 214 L57 214 C52 194 46 176 46 154Z M57 218 L66 218 C72 226 70 238 63 242 C57 238 55 228 57 218Z M3 170 L25 162 L31 182 L3 188Z'],
  ['billen', 'M3 192 L32 186 C45 196 47 216 41 230 C28 240 12 238 3 230Z'],
  ['hams', 'M5 239 C16 244 30 244 42 236 C47 256 45 276 38 294 L17 294 C10 276 6 258 5 239Z'],
  ['kuiten', 'M15 300 C22 296 32 296 39 300 C49 322 43 350 34 384 L21 384 C12 352 9 326 15 300Z'],
  ['', 'M20 388 L35 388 L38 402 L17 402Z'],
];
