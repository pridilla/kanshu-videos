const WORDS = [
  {
    "word": "Why",
    "start": 0.0,
    "end": 0.139
  },
  {
    "word": "does",
    "start": 0.167,
    "end": 0.278
  },
  {
    "word": "the",
    "start": 0.313,
    "end": 0.417
  },
  {
    "word": "Chinese",
    "start": 0.47,
    "end": 0.835
  },
  {
    "word": "word",
    "start": 0.877,
    "end": 1.043
  },
  {
    "word": "for",
    "start": 1.078,
    "end": 1.183
  },
  {
    "word": "help,",
    "start": 1.28,
    "end": 1.739
  },
  {
    "word": "\u5e2e\u52a9",
    "start": 2.295,
    "end": 2.297
  },
  {
    "word": "(b\u0101ngzh\u00f9),",
    "start": 2.303,
    "end": 2.574
  },
  {
    "word": "contain",
    "start": 2.67,
    "end": 3.339
  },
  {
    "word": "cloth,",
    "start": 3.432,
    "end": 3.965
  },
  {
    "word": "a",
    "start": 4.174,
    "end": 4.383
  },
  {
    "word": "city",
    "start": 4.438,
    "end": 4.661
  },
  {
    "word": "wall,",
    "start": 4.758,
    "end": 5.496
  },
  {
    "word": "an",
    "start": 5.519,
    "end": 5.565
  },
  {
    "word": "altar,",
    "start": 5.67,
    "end": 6.261
  },
  {
    "word": "and",
    "start": 6.348,
    "end": 6.609
  },
  {
    "word": "flexing",
    "start": 6.692,
    "end": 7.096
  },
  {
    "word": "muscles?",
    "start": 7.174,
    "end": 7.861
  },
  {
    "word": "Let's",
    "start": 8.47,
    "end": 8.904
  },
  {
    "word": "break",
    "start": 8.939,
    "end": 9.113
  },
  {
    "word": "down",
    "start": 9.169,
    "end": 9.391
  },
  {
    "word": "\u5e2e",
    "start": 9.67,
    "end": 9.687
  },
  {
    "word": "(b\u0101ng)",
    "start": 9.696,
    "end": 10.017
  },
  {
    "word": "first.",
    "start": 10.098,
    "end": 10.643
  },
  {
    "word": "The",
    "start": 10.765,
    "end": 11.13
  },
  {
    "word": "top",
    "start": 11.2,
    "end": 11.409
  },
  {
    "word": "part",
    "start": 11.464,
    "end": 11.687
  },
  {
    "word": "is",
    "start": 11.757,
    "end": 11.896
  },
  {
    "word": "\u90a6",
    "start": 12.174,
    "end": 12.197
  },
  {
    "word": "(b\u0101ng),",
    "start": 12.209,
    "end": 12.591
  },
  {
    "word": "representing",
    "start": 12.656,
    "end": 13.426
  },
  {
    "word": "a",
    "start": 13.461,
    "end": 13.496
  },
  {
    "word": "territory.",
    "start": 13.565,
    "end": 14.33
  },
  {
    "word": "The",
    "start": 14.452,
    "end": 14.817
  },
  {
    "word": "bottom",
    "start": 14.857,
    "end": 15.096
  },
  {
    "word": "part",
    "start": 15.165,
    "end": 15.443
  },
  {
    "word": "is",
    "start": 15.513,
    "end": 15.652
  },
  {
    "word": "\u5dfe",
    "start": 15.861,
    "end": 15.884
  },
  {
    "word": "(j\u012bn),",
    "start": 15.896,
    "end": 16.278
  },
  {
    "word": "a",
    "start": 16.487,
    "end": 16.696
  },
  {
    "word": "strip",
    "start": 16.754,
    "end": 17.043
  },
  {
    "word": "of",
    "start": 17.113,
    "end": 17.252
  },
  {
    "word": "woven",
    "start": 17.31,
    "end": 17.6
  },
  {
    "word": "cloth.",
    "start": 17.693,
    "end": 18.643
  },
  {
    "word": "Ancient",
    "start": 18.704,
    "end": 19.13
  },
  {
    "word": "cobblers",
    "start": 19.183,
    "end": 19.687
  },
  {
    "word": "used",
    "start": 19.743,
    "end": 19.965
  },
  {
    "word": "cloth",
    "start": 20.023,
    "end": 20.313
  },
  {
    "word": "strips",
    "start": 20.383,
    "end": 20.8
  },
  {
    "word": "to",
    "start": 20.846,
    "end": 20.939
  },
  {
    "word": "reinforce",
    "start": 21.009,
    "end": 21.635
  },
  {
    "word": "shoe",
    "start": 21.69,
    "end": 21.913
  },
  {
    "word": "borders",
    "start": 21.965,
    "end": 22.33
  },
  {
    "word": "so",
    "start": 22.377,
    "end": 22.47
  },
  {
    "word": "they",
    "start": 22.497,
    "end": 22.609
  },
  {
    "word": "wouldn't",
    "start": 22.638,
    "end": 22.887
  },
  {
    "word": "tear.",
    "start": 22.957,
    "end": 23.93
  },
  {
    "word": "\u5e2e",
    "start": 24.0,
    "end": 24.023
  },
  {
    "word": "(b\u0101ng)",
    "start": 24.035,
    "end": 24.348
  },
  {
    "word": "literally",
    "start": 24.39,
    "end": 24.765
  },
  {
    "word": "means",
    "start": 24.823,
    "end": 25.113
  },
  {
    "word": "providing",
    "start": 25.162,
    "end": 25.6
  },
  {
    "word": "protective",
    "start": 25.657,
    "end": 26.226
  },
  {
    "word": "reinforcement",
    "start": 26.286,
    "end": 27.061
  },
  {
    "word": "so",
    "start": 27.177,
    "end": 27.409
  },
  {
    "word": "someone",
    "start": 27.461,
    "end": 27.826
  },
  {
    "word": "doesn't",
    "start": 27.884,
    "end": 28.243
  },
  {
    "word": "fall",
    "start": 28.299,
    "end": 28.522
  },
  {
    "word": "apart.",
    "start": 28.591,
    "end": 29.009
  },
  {
    "word": "Now",
    "start": 29.391,
    "end": 30.122
  },
  {
    "word": "look",
    "start": 30.163,
    "end": 30.33
  },
  {
    "word": "at",
    "start": 30.377,
    "end": 30.47
  },
  {
    "word": "\u52a9",
    "start": 31.026,
    "end": 31.304
  },
  {
    "word": "(zh\u00f9).",
    "start": 31.443,
    "end": 31.635
  },
  {
    "word": "The",
    "start": 31.639,
    "end": 31.652
  },
  {
    "word": "left",
    "start": 31.708,
    "end": 31.93
  },
  {
    "word": "part",
    "start": 32.0,
    "end": 32.278
  },
  {
    "word": "is",
    "start": 32.348,
    "end": 32.487
  },
  {
    "word": "\u4e14",
    "start": 32.696,
    "end": 32.974
  },
  {
    "word": "(zh\u01d4),",
    "start": 33.113,
    "end": 33.781
  },
  {
    "word": "an",
    "start": 33.809,
    "end": 33.864
  },
  {
    "word": "ancient",
    "start": 33.875,
    "end": 33.948
  },
  {
    "word": "heavy",
    "start": 34.017,
    "end": 34.365
  },
  {
    "word": "stone",
    "start": 34.435,
    "end": 34.783
  },
  {
    "word": "altar.",
    "start": 34.863,
    "end": 35.339
  },
  {
    "word": "The",
    "start": 35.53,
    "end": 36.104
  },
  {
    "word": "right",
    "start": 36.15,
    "end": 36.383
  },
  {
    "word": "part",
    "start": 36.424,
    "end": 36.591
  },
  {
    "word": "is",
    "start": 36.684,
    "end": 36.87
  },
  {
    "word": "\u529b",
    "start": 37.217,
    "end": 37.287
  },
  {
    "word": "(l\u00ec),",
    "start": 37.322,
    "end": 37.983
  },
  {
    "word": "a",
    "start": 38.017,
    "end": 38.052
  },
  {
    "word": "flexed",
    "start": 38.122,
    "end": 38.47
  },
  {
    "word": "muscle.",
    "start": 38.539,
    "end": 39.026
  },
  {
    "word": "Lifting",
    "start": 39.443,
    "end": 40.139
  },
  {
    "word": "a",
    "start": 40.174,
    "end": 40.209
  },
  {
    "word": "heavy",
    "start": 40.267,
    "end": 40.557
  },
  {
    "word": "altar",
    "start": 40.626,
    "end": 40.974
  },
  {
    "word": "required",
    "start": 41.036,
    "end": 41.53
  },
  {
    "word": "teamwork",
    "start": 41.584,
    "end": 42.017
  },
  {
    "word": "and",
    "start": 42.052,
    "end": 42.157
  },
  {
    "word": "strength.",
    "start": 42.21,
    "end": 43.409
  },
  {
    "word": "\u52a9",
    "start": 43.757,
    "end": 43.93
  },
  {
    "word": "(zh\u00f9)",
    "start": 44.017,
    "end": 44.365
  },
  {
    "word": "literally",
    "start": 44.374,
    "end": 44.452
  },
  {
    "word": "means",
    "start": 44.51,
    "end": 44.8
  },
  {
    "word": "applying",
    "start": 44.854,
    "end": 45.287
  },
  {
    "word": "muscle",
    "start": 45.337,
    "end": 45.635
  },
  {
    "word": "power",
    "start": 45.704,
    "end": 46.052
  },
  {
    "word": "to",
    "start": 46.122,
    "end": 46.261
  },
  {
    "word": "help",
    "start": 46.317,
    "end": 46.539
  },
  {
    "word": "someone",
    "start": 46.583,
    "end": 46.887
  },
  {
    "word": "lift",
    "start": 46.957,
    "end": 47.235
  },
  {
    "word": "a",
    "start": 47.27,
    "end": 47.304
  },
  {
    "word": "heavy",
    "start": 47.35,
    "end": 47.583
  },
  {
    "word": "burden.",
    "start": 47.652,
    "end": 48.139
  },
  {
    "word": "Put",
    "start": 48.661,
    "end": 48.974
  },
  {
    "word": "them",
    "start": 49.002,
    "end": 49.113
  },
  {
    "word": "together:",
    "start": 49.159,
    "end": 50.157
  },
  {
    "word": "\u5e2e",
    "start": 50.226,
    "end": 50.25
  },
  {
    "word": "(b\u0101ng)",
    "start": 50.261,
    "end": 50.574
  },
  {
    "word": "is",
    "start": 50.62,
    "end": 50.713
  },
  {
    "word": "the",
    "start": 50.73,
    "end": 50.783
  },
  {
    "word": "protective",
    "start": 50.827,
    "end": 51.27
  },
  {
    "word": "backing,",
    "start": 51.33,
    "end": 52.035
  },
  {
    "word": "and",
    "start": 52.087,
    "end": 52.243
  },
  {
    "word": "\u52a9",
    "start": 52.661,
    "end": 52.765
  },
  {
    "word": "(zh\u00f9)",
    "start": 52.817,
    "end": 52.872
  },
  {
    "word": "is",
    "start": 52.917,
    "end": 53.01
  },
  {
    "word": "the",
    "start": 53.028,
    "end": 53.08
  },
  {
    "word": "muscle",
    "start": 53.13,
    "end": 53.428
  },
  {
    "word": "power!",
    "start": 53.486,
    "end": 53.984
  }
];
