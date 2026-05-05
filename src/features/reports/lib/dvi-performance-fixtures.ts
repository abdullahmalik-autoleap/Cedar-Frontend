import type { DviPerformanceReportResponse } from "../types/api-report-types";

/**
 * Preview fixture for the DVI Performance report.
 * Derived from real production data — all technician names anonymized.
 * Active when the selected shop name contains "kanata" (case-insensitive).
 * Includes all 12 inspection categories and 100 aggregated item rows.
 */
export const DVI_KANATA_FIXTURE: DviPerformanceReportResponse = {
  "summary": {
    "totalInspections": 2127,
    "totalRos": 2196,
    "roWithInspectionCount": 2127,
    "roWithoutInspectionCount": 69,
    "coveragePercentage": 96.9,
    "totalItemsChecked": 16059,
    "totalItemsRecommended": 1657,
    "overallRecommendationRate": 10.3
  },
  "mechanics": [
    {
      "mechanicId": "67c9b93f4ffd18ac2b3ecb10",
      "mechanicName": "Alex Bauer",
      "totalInspections": 121,
      "totalItemsChecked": 8,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "67cf863118f39ccdf2a683da",
      "mechanicName": "Kevin Chen",
      "totalInspections": 108,
      "totalItemsChecked": 4,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "68acb3a0449ccd7b5d0a2042",
      "mechanicName": "Marcus Hill",
      "totalInspections": 107,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "68dadfd0153f4b5356be7660",
      "mechanicName": "Jake Baker",
      "totalInspections": 101,
      "totalItemsChecked": 1944,
      "totalItemsRecommended": 123,
      "recommendationRate": 6.3
    },
    {
      "mechanicId": "685369c1879008dc3582d6b7",
      "mechanicName": "Sam Torres",
      "totalInspections": 97,
      "totalItemsChecked": 2295,
      "totalItemsRecommended": 94,
      "recommendationRate": 4.1
    },
    {
      "mechanicId": "67980a4707d5dbb9fbbf40b9",
      "mechanicName": "Chris Yuen",
      "totalInspections": 96,
      "totalItemsChecked": 466,
      "totalItemsRecommended": 12,
      "recommendationRate": 2.6
    },
    {
      "mechanicId": "67cf85df21b812fbd22d1b71",
      "mechanicName": "Jason Park",
      "totalInspections": 95,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "68515ad21d37742e0ba6c428",
      "mechanicName": "Mike Daoud",
      "totalInspections": 92,
      "totalItemsChecked": 1513,
      "totalItemsRecommended": 158,
      "recommendationRate": 10.4
    },
    {
      "mechanicId": "680794f7c0e573a185f1b5f3",
      "mechanicName": "Zach Lin",
      "totalInspections": 89,
      "totalItemsChecked": 64,
      "totalItemsRecommended": 4,
      "recommendationRate": 6.3
    },
    {
      "mechanicId": "69b9550cbc00437c11fda789",
      "mechanicName": "Justin Taylor",
      "totalInspections": 82,
      "totalItemsChecked": 655,
      "totalItemsRecommended": 35,
      "recommendationRate": 5.3
    },
    {
      "mechanicId": "6853697b67be6fa0885db63c",
      "mechanicName": "Rob Santos",
      "totalInspections": 79,
      "totalItemsChecked": 1296,
      "totalItemsRecommended": 80,
      "recommendationRate": 6.2
    },
    {
      "mechanicId": "69c12ce1694582d8824bb9fd",
      "mechanicName": "Ibrahim Ross",
      "totalInspections": 79,
      "totalItemsChecked": 2194,
      "totalItemsRecommended": 218,
      "recommendationRate": 9.9
    },
    {
      "mechanicId": "67980a05845cd8f558ab32fd",
      "mechanicName": "Milton Douglas",
      "totalInspections": 78,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "6705c5fe203eb20051e8580c",
      "mechanicName": "Henry Ford",
      "totalInspections": 72,
      "totalItemsChecked": 20,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "6850a6ef16e2762c13c4e74a",
      "mechanicName": "Kaylin Peters",
      "totalInspections": 68,
      "totalItemsChecked": 1400,
      "totalItemsRecommended": 273,
      "recommendationRate": 19.5
    },
    {
      "mechanicId": "67a0c9969299c50058a26bf7",
      "mechanicName": "Tomas Navarro",
      "totalInspections": 67,
      "totalItemsChecked": 126,
      "totalItemsRecommended": 17,
      "recommendationRate": 13.5
    },
    {
      "mechanicId": "67980a2c5ead1dc72d81f2e4",
      "mechanicName": "Andre Delaney",
      "totalInspections": 66,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "6707e9621807110065548e26",
      "mechanicName": "Eric Sullivan",
      "totalInspections": 65,
      "totalItemsChecked": 44,
      "totalItemsRecommended": 6,
      "recommendationRate": 13.6
    },
    {
      "mechanicId": "6850a6cc16e2762c13c4c093",
      "mechanicName": "Diana Moreau",
      "totalInspections": 63,
      "totalItemsChecked": 994,
      "totalItemsRecommended": 158,
      "recommendationRate": 15.9
    },
    {
      "mechanicId": "6853695c9bcb64e20a4465b1",
      "mechanicName": "Lucas Andrade",
      "totalInspections": 60,
      "totalItemsChecked": 600,
      "totalItemsRecommended": 154,
      "recommendationRate": 25.7
    },
    {
      "mechanicId": "6705c5885ca9fa0045e3b8f5",
      "mechanicName": "Priya Patel",
      "totalInspections": 58,
      "totalItemsChecked": 579,
      "totalItemsRecommended": 31,
      "recommendationRate": 5.4
    },
    {
      "mechanicId": "68515ef207fc66d00f509810",
      "mechanicName": "Nathan Kim",
      "totalInspections": 56,
      "totalItemsChecked": 665,
      "totalItemsRecommended": 109,
      "recommendationRate": 16.4
    },
    {
      "mechanicId": "67cf85c0561e3e9997df95b7",
      "mechanicName": "Sophie Tremblay",
      "totalInspections": 53,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "67980acc685b2b789c99aca3",
      "mechanicName": "Carlos Rivera",
      "totalInspections": 52,
      "totalItemsChecked": 42,
      "totalItemsRecommended": 4,
      "recommendationRate": 9.5
    },
    {
      "mechanicId": "685369031e239a48df552ba9",
      "mechanicName": "Lena Schmidt",
      "totalInspections": 48,
      "totalItemsChecked": 312,
      "totalItemsRecommended": 70,
      "recommendationRate": 22.4
    },
    {
      "mechanicId": "679809c30cbacfdec223ef30",
      "mechanicName": "Omar Hassan",
      "totalInspections": 46,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "68536930e34474d36154e011",
      "mechanicName": "Fatima El-Amin",
      "totalInspections": 42,
      "totalItemsChecked": 349,
      "totalItemsRecommended": 50,
      "recommendationRate": 14.3
    },
    {
      "mechanicId": "685369a130be6d64c1dda05a",
      "mechanicName": "Derek Walsh",
      "totalInspections": 32,
      "totalItemsChecked": 485,
      "totalItemsRecommended": 61,
      "recommendationRate": 12.6
    },
    {
      "mechanicId": "6705c5ab203eb20051e85765",
      "mechanicName": "Aaliya Baptiste",
      "totalInspections": 18,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "67cf859e86bcd1bffd306fb5",
      "mechanicName": "Steven Johal",
      "totalInspections": 9,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "69e680f41de916b0b747c2d8",
      "mechanicName": "Mei-Ling Zhao",
      "totalInspections": 7,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "685368dc879008dc3582af69",
      "mechanicName": "Javier Ortega",
      "totalInspections": 4,
      "totalItemsChecked": 4,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "6850a6652bf04329f54c95e1",
      "mechanicName": "Brenda Nwosu",
      "totalInspections": 1,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "670579edffba9d00397d670c",
      "mechanicName": "Patrick Osei",
      "totalInspections": 1,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    },
    {
      "mechanicId": "__unassigned__",
      "mechanicName": "Unassigned",
      "totalInspections": 15,
      "totalItemsChecked": 0,
      "totalItemsRecommended": 0,
      "recommendationRate": 0
    }
  ],
  "categories": [
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemCount": 17,
      "avgRecommendationRate": 9.3
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemCount": 13,
      "avgRecommendationRate": 6.5
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemCount": 10,
      "avgRecommendationRate": 6.7
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemCount": 9,
      "avgRecommendationRate": 12.4
    },
    {
      "categoryId": "brake inspection",
      "categoryName": "Brake Inspection",
      "itemCount": 4,
      "avgRecommendationRate": 13.6
    },
    {
      "categoryId": "brake system road test",
      "categoryName": "Brake System Road Test",
      "itemCount": 4,
      "avgRecommendationRate": 6.3
    },
    {
      "categoryId": "additional evaluation",
      "categoryName": "Additional Evaluation",
      "itemCount": 3,
      "avgRecommendationRate": 10
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemCount": 13,
      "avgRecommendationRate": 15
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemCount": 13,
      "avgRecommendationRate": 25.9
    },
    {
      "categoryId": "parking brake",
      "categoryName": "Parking Brake",
      "itemCount": 5,
      "avgRecommendationRate": 5.7
    },
    {
      "categoryId": "others",
      "categoryName": "Others",
      "itemCount": 1,
      "avgRecommendationRate": 25
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemCount": 17,
      "avgRecommendationRate": 15.7
    }
  ],
  "itemRows": [
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|pads or shoes - driver rear",
      "itemName": "Pads or Shoes - Driver Rear",
      "checkedCount": 17,
      "recommendedCount": 12,
      "recommendationRate": 70.6,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 9,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 2,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|rotor or drum - driver rear",
      "itemName": "Rotor or Drum - Driver Rear",
      "checkedCount": 16,
      "recommendedCount": 11,
      "recommendationRate": 68.8,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 8,
          "recommendationRate": 88.9
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|pads or shoes - passenger rear",
      "itemName": "Pads or Shoes - Passenger Rear",
      "checkedCount": 21,
      "recommendedCount": 14,
      "recommendationRate": 66.7,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 12,
          "recommendedCount": 10,
          "recommendationRate": 83.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 3,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|rotor or drum - passenger rear",
      "itemName": "Rotor or Drum - Passenger Rear",
      "checkedCount": 19,
      "recommendedCount": 12,
      "recommendationRate": 63.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 12,
          "recommendedCount": 10,
          "recommendationRate": 83.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 2,
          "recommendationRate": 66.7
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|brake pads - driver front",
      "itemName": "Brake Pads - Driver Front",
      "checkedCount": 20,
      "recommendedCount": 10,
      "recommendationRate": 50,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 11,
          "recommendedCount": 6,
          "recommendationRate": 54.5
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 2,
          "recommendationRate": 66.7
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|catalytic converters",
      "itemName": "Catalytic Converters",
      "checkedCount": 2,
      "recommendedCount": 1,
      "recommendationRate": 50,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|exhaust pipes - front",
      "itemName": "Exhaust Pipes - Front",
      "checkedCount": 2,
      "recommendedCount": 1,
      "recommendationRate": 50,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|exhaust pipes - rear",
      "itemName": "Exhaust Pipes - Rear",
      "checkedCount": 2,
      "recommendedCount": 1,
      "recommendationRate": 50,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|mufflers / resonators - rear",
      "itemName": "Mufflers / Resonators - Rear",
      "checkedCount": 4,
      "recommendedCount": 2,
      "recommendationRate": 50,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|rotor - driver front",
      "itemName": "Rotor - Driver Front",
      "checkedCount": 17,
      "recommendedCount": 7,
      "recommendationRate": 41.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 10,
          "recommendedCount": 5,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|rotor - passenger front",
      "itemName": "Rotor - Passenger Front",
      "checkedCount": 17,
      "recommendedCount": 7,
      "recommendationRate": 41.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 10,
          "recommendedCount": 5,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|brake pads - passenger front",
      "itemName": "Brake Pads - Passenger Front",
      "checkedCount": 19,
      "recommendedCount": 7,
      "recommendationRate": 36.8,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 10,
          "recommendedCount": 4,
          "recommendationRate": 40
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|heat shields",
      "itemName": "Heat Shields",
      "checkedCount": 3,
      "recommendedCount": 1,
      "recommendationRate": 33.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|mufflers / resonators - front",
      "itemName": "Mufflers / Resonators - Front",
      "checkedCount": 3,
      "recommendedCount": 1,
      "recommendationRate": 33.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|caliper - passenger rear",
      "itemName": "Caliper - Passenger Rear",
      "checkedCount": 14,
      "recommendedCount": 4,
      "recommendationRate": 28.6,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 6,
          "recommendedCount": 2,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "parking brake",
      "categoryName": "Parking Brake",
      "itemId": "parking brake|parking brake [electronic brake requires additional labor]",
      "itemName": "Parking Brake [electronic brake requires additional labor]",
      "checkedCount": 7,
      "recommendedCount": 2,
      "recommendationRate": 28.6,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 2,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|other notable - tires",
      "itemName": "Other Notable - Tires",
      "checkedCount": 207,
      "recommendedCount": 59,
      "recommendationRate": 28.5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 23,
          "recommendedCount": 11,
          "recommendationRate": 47.8
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 7,
          "recommendationRate": 11.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 13,
          "recommendedCount": 4,
          "recommendationRate": 30.8
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 4,
          "recommendedCount": 4,
          "recommendationRate": 100
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 36,
          "recommendedCount": 21,
          "recommendationRate": 58.3
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 8,
          "recommendedCount": 6,
          "recommendationRate": 75
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 19,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 2,
          "recommendationRate": 66.7
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 2,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|cabin air filter",
      "itemName": "Cabin Air Filter",
      "checkedCount": 237,
      "recommendedCount": 64,
      "recommendationRate": 27,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 22,
          "recommendedCount": 6,
          "recommendationRate": 27.3
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 42,
          "recommendedCount": 5,
          "recommendationRate": 11.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 28,
          "recommendedCount": 8,
          "recommendationRate": 28.6
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 18,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 18,
          "recommendationRate": 41.9
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 16,
          "recommendedCount": 13,
          "recommendationRate": 81.3
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 6,
          "recommendedCount": 2,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 7,
          "recommendedCount": 1,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 3,
          "recommendationRate": 60
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 9,
          "recommendedCount": 4,
          "recommendationRate": 44.4
        }
      ]
    },
    {
      "categoryId": "brake system road test",
      "categoryName": "Brake System Road Test",
      "itemId": "brake system road test|brake pedal feel",
      "itemName": "Brake Pedal Feel",
      "checkedCount": 8,
      "recommendedCount": 2,
      "recommendationRate": 25,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "others",
      "categoryName": "Others",
      "itemId": "others|other notable",
      "itemName": "Other Notable",
      "checkedCount": 4,
      "recommendedCount": 1,
      "recommendationRate": 25,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|dash indicator lights",
      "itemName": "Dash Indicator Lights",
      "checkedCount": 539,
      "recommendedCount": 129,
      "recommendationRate": 23.9,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 65,
          "recommendedCount": 12,
          "recommendationRate": 18.5
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 62,
          "recommendedCount": 5,
          "recommendationRate": 8.1
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 76,
          "recommendedCount": 16,
          "recommendationRate": 21.1
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 29,
          "recommendedCount": 3,
          "recommendationRate": 10.3
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 64,
          "recommendedCount": 26,
          "recommendationRate": 40.6
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 55,
          "recommendedCount": 10,
          "recommendationRate": 18.2
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 52,
          "recommendedCount": 9,
          "recommendationRate": 17.3
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 20,
          "recommendedCount": 12,
          "recommendationRate": 60
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 3,
          "recommendationRate": 27.3
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 41,
          "recommendedCount": 18,
          "recommendationRate": 43.9
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 17,
          "recommendedCount": 9,
          "recommendationRate": 52.9
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 13,
          "recommendedCount": 5,
          "recommendationRate": 38.5
        }
      ]
    },
    {
      "categoryId": "brake inspection",
      "categoryName": "Brake Inspection",
      "itemId": "brake inspection|pads or shoes - rear",
      "itemName": "Pads or Shoes - Rear",
      "checkedCount": 415,
      "recommendedCount": 92,
      "recommendationRate": 22.2,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 63,
          "recommendedCount": 8,
          "recommendationRate": 12.7
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 62,
          "recommendedCount": 4,
          "recommendationRate": 6.5
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 5,
          "recommendedCount": 3,
          "recommendationRate": 60
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 15,
          "recommendedCount": 2,
          "recommendationRate": 13.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 53,
          "recommendedCount": 9,
          "recommendationRate": 17
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 70,
          "recommendedCount": 4,
          "recommendationRate": 5.7
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 50,
          "recommendedCount": 11,
          "recommendationRate": 22
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 29,
          "recommendedCount": 20,
          "recommendationRate": 69
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 12,
          "recommendedCount": 8,
          "recommendationRate": 66.7
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 8,
          "recommendedCount": 3,
          "recommendationRate": 37.5
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 18,
          "recommendedCount": 9,
          "recommendationRate": 50
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 4,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 7,
          "recommendedCount": 3,
          "recommendationRate": 42.9
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|engine air filter",
      "itemName": "Engine Air Filter",
      "checkedCount": 286,
      "recommendedCount": 61,
      "recommendationRate": 21.3,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 38,
          "recommendedCount": 4,
          "recommendationRate": 10.5
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 40,
          "recommendedCount": 4,
          "recommendationRate": 10
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 29,
          "recommendedCount": 10,
          "recommendationRate": 34.5
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 2,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 22,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 16,
          "recommendationRate": 37.2
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 28,
          "recommendedCount": 17,
          "recommendationRate": 60.7
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 15,
          "recommendedCount": 4,
          "recommendationRate": 26.7
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 6,
          "recommendedCount": 1,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 1,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "additional evaluation",
      "categoryName": "Additional Evaluation",
      "itemId": "additional evaluation|fluid level & condition",
      "itemName": "Fluid Level & Condition",
      "checkedCount": 10,
      "recommendedCount": 2,
      "recommendationRate": 20,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|caliper - driver front",
      "itemName": "Caliper - Driver Front",
      "checkedCount": 15,
      "recommendedCount": 3,
      "recommendationRate": 20,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|other notable - general",
      "itemName": "Other Notable - General",
      "checkedCount": 118,
      "recommendedCount": 23,
      "recommendationRate": 19.5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 9,
          "recommendedCount": 3,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 39,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 9,
          "recommendedCount": 3,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 16,
          "recommendedCount": 13,
          "recommendationRate": 81.3
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|engine oil",
      "itemName": "Engine Oil",
      "checkedCount": 314,
      "recommendedCount": 60,
      "recommendationRate": 19.1,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 36,
          "recommendedCount": 2,
          "recommendationRate": 5.6
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 41,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 28,
          "recommendedCount": 6,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 46,
          "recommendedCount": 45,
          "recommendationRate": 97.8
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 33,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 21,
          "recommendedCount": 1,
          "recommendationRate": 4.8
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "brake inspection",
      "categoryName": "Brake Inspection",
      "itemId": "brake inspection|brake pads - front",
      "itemName": "Brake Pads - Front",
      "checkedCount": 422,
      "recommendedCount": 75,
      "recommendationRate": 17.8,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 63,
          "recommendedCount": 5,
          "recommendationRate": 7.9
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 63,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 2,
          "recommendationRate": 20
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 6,
          "recommendedCount": 3,
          "recommendationRate": 50
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 2,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 54,
          "recommendedCount": 2,
          "recommendationRate": 3.7
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 70,
          "recommendedCount": 3,
          "recommendationRate": 4.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 50,
          "recommendedCount": 14,
          "recommendationRate": 28
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 30,
          "recommendedCount": 18,
          "recommendationRate": 60
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 12,
          "recommendedCount": 6,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 5,
          "recommendationRate": 55.6
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 20,
          "recommendedCount": 8,
          "recommendationRate": 40
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 2,
          "recommendationRate": 25
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 7,
          "recommendedCount": 2,
          "recommendationRate": 28.6
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|battery / cables",
      "itemName": "Battery / Cables",
      "checkedCount": 300,
      "recommendedCount": 47,
      "recommendationRate": 15.7,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 26,
          "recommendedCount": 2,
          "recommendationRate": 7.7
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 39,
          "recommendedCount": 17,
          "recommendationRate": 43.6
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 29,
          "recommendedCount": 3,
          "recommendationRate": 10.3
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 2,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 24,
          "recommendedCount": 1,
          "recommendationRate": 4.2
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 42,
          "recommendedCount": 6,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 29,
          "recommendedCount": 8,
          "recommendationRate": 27.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 17,
          "recommendedCount": 1,
          "recommendationRate": 5.9
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 14,
          "recommendedCount": 2,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 19,
          "recommendedCount": 1,
          "recommendationRate": 5.3
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|body",
      "itemName": "Body",
      "checkedCount": 456,
      "recommendedCount": 68,
      "recommendationRate": 14.9,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 64,
          "recommendedCount": 2,
          "recommendationRate": 3.1
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 61,
          "recommendedCount": 4,
          "recommendationRate": 6.6
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 71,
          "recommendedCount": 11,
          "recommendationRate": 15.5
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 2,
          "recommendationRate": 7.4
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 62,
          "recommendedCount": 23,
          "recommendationRate": 37.1
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 11,
          "recommendedCount": 6,
          "recommendationRate": 54.5
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 50,
          "recommendedCount": 6,
          "recommendationRate": 12
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 8,
          "recommendedCount": 6,
          "recommendationRate": 75
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 45,
          "recommendedCount": 6,
          "recommendationRate": 13.3
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 1,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 12,
          "recommendedCount": 1,
          "recommendationRate": 8.3
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|lugs or studs - rear",
      "itemName": "Lugs or Studs - Rear",
      "checkedCount": 7,
      "recommendedCount": 1,
      "recommendationRate": 14.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|hoses & lines - rear",
      "itemName": "Hoses & Lines - Rear",
      "checkedCount": 7,
      "recommendedCount": 1,
      "recommendationRate": 14.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|tire condition - driver front",
      "itemName": "Tire Condition - Driver Front",
      "checkedCount": 537,
      "recommendedCount": 76,
      "recommendationRate": 14.2,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 66,
          "recommendedCount": 8,
          "recommendationRate": 12.1
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 64,
          "recommendedCount": 9,
          "recommendationRate": 14.1
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 2,
          "recommendationRate": 20
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 70,
          "recommendedCount": 9,
          "recommendationRate": 12.9
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 15,
          "recommendedCount": 5,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 54,
          "recommendedCount": 6,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 77,
          "recommendedCount": 8,
          "recommendationRate": 10.4
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 49,
          "recommendedCount": 11,
          "recommendationRate": 22.4
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 36,
          "recommendedCount": 4,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 18,
          "recommendedCount": 5,
          "recommendationRate": 27.8
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 22,
          "recommendedCount": 1,
          "recommendationRate": 4.5
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 23,
          "recommendedCount": 2,
          "recommendationRate": 8.7
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|exhaust system",
      "itemName": "Exhaust System",
      "checkedCount": 352,
      "recommendedCount": 49,
      "recommendationRate": 13.9,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 51,
          "recommendedCount": 1,
          "recommendationRate": 2
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 53,
          "recommendedCount": 1,
          "recommendationRate": 1.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 30,
          "recommendedCount": 5,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 28,
          "recommendedCount": 1,
          "recommendationRate": 3.6
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 40,
          "recommendedCount": 4,
          "recommendationRate": 10
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 42,
          "recommendedCount": 12,
          "recommendationRate": 28.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 24,
          "recommendedCount": 10,
          "recommendationRate": 41.7
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 16,
          "recommendedCount": 11,
          "recommendationRate": 68.8
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 2,
          "recommendationRate": 18.2
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|tire condition - passenger front",
      "itemName": "Tire Condition - Passenger Front",
      "checkedCount": 535,
      "recommendedCount": 74,
      "recommendationRate": 13.8,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 66,
          "recommendedCount": 9,
          "recommendationRate": 13.6
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 64,
          "recommendedCount": 9,
          "recommendationRate": 14.1
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 68,
          "recommendedCount": 6,
          "recommendationRate": 8.8
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 13,
          "recommendedCount": 3,
          "recommendationRate": 23.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 54,
          "recommendedCount": 7,
          "recommendationRate": 13
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 77,
          "recommendedCount": 8,
          "recommendationRate": 10.4
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 50,
          "recommendedCount": 11,
          "recommendationRate": 22
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 36,
          "recommendedCount": 3,
          "recommendationRate": 8.3
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 19,
          "recommendedCount": 6,
          "recommendationRate": 31.6
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 22,
          "recommendedCount": 3,
          "recommendationRate": 13.6
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 23,
          "recommendedCount": 2,
          "recommendationRate": 8.7
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|coolant",
      "itemName": "Coolant",
      "checkedCount": 309,
      "recommendedCount": 42,
      "recommendationRate": 13.6,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 36,
          "recommendedCount": 6,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 41,
          "recommendedCount": 2,
          "recommendationRate": 4.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 29,
          "recommendedCount": 8,
          "recommendationRate": 27.6
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 1,
          "recommendationRate": 3.7
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 42,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 34,
          "recommendedCount": 10,
          "recommendationRate": 29.4
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 18,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 13,
          "recommendedCount": 4,
          "recommendationRate": 30.8
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 7,
          "recommendedCount": 1,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 12,
          "recommendedCount": 3,
          "recommendationRate": 25
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|front left (fl)",
      "itemName": "Front left (FL)",
      "checkedCount": 138,
      "recommendedCount": 17,
      "recommendationRate": 12.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "67c9b93f4ffd18ac2b3ecb10",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67cf863118f39ccdf2a683da",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 25,
          "recommendedCount": 2,
          "recommendationRate": 8
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 21,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "680794f7c0e573a185f1b5f3",
          "checkedCount": 16,
          "recommendedCount": 3,
          "recommendationRate": 18.8
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5fe203eb20051e8580c",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 20,
          "recommendedCount": 6,
          "recommendationRate": 30
        },
        {
          "mechanicId": "6707e9621807110065548e26",
          "checkedCount": 11,
          "recommendedCount": 3,
          "recommendationRate": 27.3
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685368dc879008dc3582af69",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|alignment quick check",
      "itemName": "Alignment Quick Check",
      "checkedCount": 144,
      "recommendedCount": 16,
      "recommendationRate": 11.1,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 4,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 16,
          "recommendedCount": 1,
          "recommendationRate": 6.3
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 5,
          "recommendedCount": 4,
          "recommendationRate": 80
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 4,
          "recommendedCount": 3,
          "recommendationRate": 75
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 14,
          "recommendedCount": 4,
          "recommendationRate": 28.6
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|tire condition - passenger rear",
      "itemName": "Tire Condition - Passenger Rear",
      "checkedCount": 531,
      "recommendedCount": 57,
      "recommendationRate": 10.7,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 66,
          "recommendedCount": 6,
          "recommendationRate": 9.1
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 64,
          "recommendedCount": 7,
          "recommendationRate": 10.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 68,
          "recommendedCount": 6,
          "recommendationRate": 8.8
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 15,
          "recommendedCount": 3,
          "recommendationRate": 20
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 55,
          "recommendedCount": 6,
          "recommendationRate": 10.9
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 77,
          "recommendedCount": 8,
          "recommendationRate": 10.4
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 48,
          "recommendedCount": 8,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 34,
          "recommendedCount": 1,
          "recommendationRate": 2.9
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 18,
          "recommendedCount": 3,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 20,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 23,
          "recommendedCount": 3,
          "recommendationRate": 13
        }
      ]
    },
    {
      "categoryId": "brake inspection",
      "categoryName": "Brake Inspection",
      "itemId": "brake inspection|brake system observations",
      "itemName": "Brake System Observations",
      "checkedCount": 253,
      "recommendedCount": 27,
      "recommendationRate": 10.7,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 51,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 70,
          "recommendedCount": 11,
          "recommendationRate": 15.7
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 13,
          "recommendedCount": 1,
          "recommendationRate": 7.7
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 60,
          "recommendedCount": 1,
          "recommendationRate": 1.7
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 10,
          "recommendedCount": 7,
          "recommendationRate": 70
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|tire condition - driver rear",
      "itemName": "Tire Condition - Driver Rear",
      "checkedCount": 529,
      "recommendedCount": 56,
      "recommendationRate": 10.6,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 66,
          "recommendedCount": 7,
          "recommendationRate": 10.6
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 64,
          "recommendedCount": 8,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 67,
          "recommendedCount": 4,
          "recommendationRate": 6
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 2,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 55,
          "recommendedCount": 6,
          "recommendationRate": 10.9
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 77,
          "recommendedCount": 8,
          "recommendationRate": 10.4
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 49,
          "recommendedCount": 9,
          "recommendationRate": 18.4
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 34,
          "recommendedCount": 1,
          "recommendationRate": 2.9
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 18,
          "recommendedCount": 3,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 20,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 22,
          "recommendedCount": 2,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|control arms / bushings",
      "itemName": "Control Arms / Bushings",
      "checkedCount": 400,
      "recommendedCount": 40,
      "recommendationRate": 10,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 59,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 2,
          "recommendationRate": 3.4
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 32,
          "recommendedCount": 3,
          "recommendationRate": 9.4
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 51,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 44,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 42,
          "recommendedCount": 12,
          "recommendationRate": 28.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 27,
          "recommendedCount": 12,
          "recommendationRate": 44.4
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 15,
          "recommendedCount": 2,
          "recommendationRate": 13.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 11,
          "recommendedCount": 3,
          "recommendationRate": 27.3
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 12,
          "recommendedCount": 3,
          "recommendationRate": 25
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "additional evaluation",
      "categoryName": "Additional Evaluation",
      "itemId": "additional evaluation|master cylinder / auxiliary reservoir",
      "itemName": "Master Cylinder / Auxiliary Reservoir",
      "checkedCount": 10,
      "recommendedCount": 1,
      "recommendationRate": 10,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|caliper - driver rear",
      "itemName": "Caliper - Driver Rear",
      "checkedCount": 10,
      "recommendedCount": 1,
      "recommendationRate": 10,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|fluid leaks",
      "itemName": "Fluid Leaks",
      "checkedCount": 288,
      "recommendedCount": 28,
      "recommendationRate": 9.7,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 10,
          "recommendedCount": 2,
          "recommendationRate": 20
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 52,
          "recommendedCount": 1,
          "recommendationRate": 1.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 26,
          "recommendedCount": 5,
          "recommendationRate": 19.2
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 23,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 2,
          "recommendationRate": 4.7
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 38,
          "recommendedCount": 8,
          "recommendationRate": 21.1
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 18,
          "recommendedCount": 2,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 7,
          "recommendedCount": 1,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 4,
          "recommendationRate": 36.4
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|shocks & struts",
      "itemName": "Shocks & Struts",
      "checkedCount": 412,
      "recommendedCount": 35,
      "recommendationRate": 8.5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 61,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 33,
          "recommendedCount": 1,
          "recommendationRate": 3
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 53,
          "recommendedCount": 2,
          "recommendationRate": 3.8
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 44,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 43,
          "recommendedCount": 9,
          "recommendationRate": 20.9
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 27,
          "recommendedCount": 8,
          "recommendationRate": 29.6
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 18,
          "recommendedCount": 5,
          "recommendationRate": 27.8
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 6,
          "recommendedCount": 4,
          "recommendationRate": 66.7
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|wipers - rear",
      "itemName": "Wipers - Rear",
      "checkedCount": 352,
      "recommendedCount": 29,
      "recommendationRate": 8.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 44,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 57,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 53,
          "recommendedCount": 4,
          "recommendationRate": 7.5
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 15,
          "recommendedCount": 2,
          "recommendationRate": 13.3
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 41,
          "recommendedCount": 6,
          "recommendationRate": 14.6
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 35,
          "recommendedCount": 6,
          "recommendationRate": 17.1
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 29,
          "recommendedCount": 4,
          "recommendationRate": 13.8
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 6,
          "recommendedCount": 1,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 10,
          "recommendedCount": 2,
          "recommendationRate": 20
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|ball joints (upper and lower)",
      "itemName": "Ball Joints (Upper and Lower)",
      "checkedCount": 402,
      "recommendedCount": 30,
      "recommendationRate": 7.5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 61,
          "recommendedCount": 2,
          "recommendationRate": 3.3
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 33,
          "recommendedCount": 2,
          "recommendationRate": 6.1
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 53,
          "recommendedCount": 4,
          "recommendationRate": 7.5
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 2,
          "recommendationRate": 4.7
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 41,
          "recommendedCount": 2,
          "recommendationRate": 4.9
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 25,
          "recommendedCount": 8,
          "recommendationRate": 32
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 16,
          "recommendedCount": 2,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 6,
          "recommendationRate": 75
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|windshield washer fluid",
      "itemName": "Windshield Washer Fluid",
      "checkedCount": 300,
      "recommendedCount": 22,
      "recommendationRate": 7.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 34,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 41,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 29,
          "recommendedCount": 1,
          "recommendationRate": 3.4
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 25,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 33,
          "recommendedCount": 19,
          "recommendationRate": 57.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 18,
          "recommendedCount": 1,
          "recommendationRate": 5.6
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 15,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|belts (except timing)",
      "itemName": "Belts (Except Timing)",
      "checkedCount": 318,
      "recommendedCount": 23,
      "recommendationRate": 7.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 31,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 38,
          "recommendedCount": 1,
          "recommendationRate": 2.6
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 27,
          "recommendedCount": 2,
          "recommendationRate": 7.4
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 26,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 35,
          "recommendedCount": 3,
          "recommendationRate": 8.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 18,
          "recommendedCount": 2,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 16,
          "recommendedCount": 2,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 21,
          "recommendedCount": 8,
          "recommendationRate": 38.1
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 6,
          "recommendedCount": 1,
          "recommendationRate": 16.7
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 10,
          "recommendedCount": 3,
          "recommendationRate": 30
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|front right (fr)",
      "itemName": "Front right (FR)",
      "checkedCount": 138,
      "recommendedCount": 10,
      "recommendationRate": 7.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "67c9b93f4ffd18ac2b3ecb10",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67cf863118f39ccdf2a683da",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 25,
          "recommendedCount": 1,
          "recommendationRate": 4
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 21,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "680794f7c0e573a185f1b5f3",
          "checkedCount": 16,
          "recommendedCount": 1,
          "recommendationRate": 6.3
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6705c5fe203eb20051e8580c",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 20,
          "recommendedCount": 3,
          "recommendationRate": 15
        },
        {
          "mechanicId": "6707e9621807110065548e26",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685368dc879008dc3582af69",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|rear left (rl)",
      "itemName": "Rear left (RL)",
      "checkedCount": 138,
      "recommendedCount": 10,
      "recommendationRate": 7.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "67c9b93f4ffd18ac2b3ecb10",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67cf863118f39ccdf2a683da",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 25,
          "recommendedCount": 2,
          "recommendationRate": 8
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 21,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "680794f7c0e573a185f1b5f3",
          "checkedCount": 16,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5fe203eb20051e8580c",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 20,
          "recommendedCount": 3,
          "recommendationRate": 15
        },
        {
          "mechanicId": "6707e9621807110065548e26",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685368dc879008dc3582af69",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "tire inspection",
      "categoryName": "Tire Inspection",
      "itemId": "tire inspection|rear right (rr)",
      "itemName": "Rear right (RR)",
      "checkedCount": 138,
      "recommendedCount": 10,
      "recommendationRate": 7.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "67c9b93f4ffd18ac2b3ecb10",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67cf863118f39ccdf2a683da",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 25,
          "recommendedCount": 2,
          "recommendationRate": 8
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 21,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "680794f7c0e573a185f1b5f3",
          "checkedCount": 16,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5fe203eb20051e8580c",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 20,
          "recommendedCount": 3,
          "recommendationRate": 15
        },
        {
          "mechanicId": "6707e9621807110065548e26",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "685368dc879008dc3582af69",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|steering system",
      "itemName": "Steering System",
      "checkedCount": 410,
      "recommendedCount": 27,
      "recommendationRate": 6.6,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 62,
          "recommendedCount": 3,
          "recommendationRate": 4.8
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 33,
          "recommendedCount": 2,
          "recommendationRate": 6.1
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 53,
          "recommendedCount": 3,
          "recommendationRate": 5.7
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 44,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 41,
          "recommendedCount": 7,
          "recommendationRate": 17.1
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 26,
          "recommendedCount": 3,
          "recommendationRate": 11.5
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 20,
          "recommendedCount": 5,
          "recommendationRate": 25
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 2,
          "recommendationRate": 25
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|caliper - passenger front",
      "itemName": "Caliper - Passenger Front",
      "checkedCount": 16,
      "recommendedCount": 1,
      "recommendationRate": 6.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|sway bar links & bushings",
      "itemName": "Sway Bar Links & Bushings",
      "checkedCount": 381,
      "recommendedCount": 22,
      "recommendationRate": 5.8,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 55,
          "recommendedCount": 1,
          "recommendationRate": 1.8
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 34,
          "recommendedCount": 1,
          "recommendationRate": 2.9
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 51,
          "recommendedCount": 7,
          "recommendationRate": 13.7
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 3,
          "recommendationRate": 7
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 44,
          "recommendedCount": 2,
          "recommendationRate": 4.5
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 21,
          "recommendedCount": 1,
          "recommendationRate": 4.8
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 9,
          "recommendedCount": 3,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|exterior lights - rear",
      "itemName": "Exterior Lights - Rear",
      "checkedCount": 496,
      "recommendedCount": 26,
      "recommendationRate": 5.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 65,
          "recommendedCount": 2,
          "recommendationRate": 3.1
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 61,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 71,
          "recommendedCount": 1,
          "recommendationRate": 1.4
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 1,
          "recommendationRate": 3.7
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 60,
          "recommendedCount": 9,
          "recommendationRate": 15
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 54,
          "recommendedCount": 3,
          "recommendationRate": 5.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 50,
          "recommendedCount": 5,
          "recommendationRate": 10
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 18,
          "recommendedCount": 2,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 25,
          "recommendedCount": 2,
          "recommendationRate": 8
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 12,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|rear differential",
      "itemName": "Rear Differential",
      "checkedCount": 77,
      "recommendedCount": 4,
      "recommendationRate": 5.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 27,
          "recommendedCount": 1,
          "recommendationRate": 3.7
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|suspension components",
      "itemName": "Suspension Components",
      "checkedCount": 389,
      "recommendedCount": 20,
      "recommendationRate": 5.1,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 60,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 31,
          "recommendedCount": 1,
          "recommendationRate": 3.2
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 52,
          "recommendedCount": 1,
          "recommendationRate": 1.9
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 41,
          "recommendedCount": 10,
          "recommendationRate": 24.4
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 23,
          "recommendedCount": 3,
          "recommendationRate": 13
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 15,
          "recommendedCount": 1,
          "recommendationRate": 6.7
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 10,
          "recommendedCount": 2,
          "recommendationRate": 20
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|spark plugs",
      "itemName": "Spark Plugs",
      "checkedCount": 79,
      "recommendedCount": 4,
      "recommendationRate": 5.1,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 15,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 4,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 3,
          "recommendationRate": 50
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|other notable - road contact points",
      "itemName": "Other Notable - Road Contact Points",
      "checkedCount": 160,
      "recommendedCount": 8,
      "recommendationRate": 5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 1,
          "recommendationRate": 1.7
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 1,
          "recommendationRate": 10
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 2,
          "recommendedCount": 2,
          "recommendationRate": 100
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|wipers - front",
      "itemName": "Wipers - Front",
      "checkedCount": 487,
      "recommendedCount": 22,
      "recommendationRate": 4.5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 60,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 60,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 70,
          "recommendedCount": 2,
          "recommendationRate": 2.9
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 28,
          "recommendedCount": 1,
          "recommendationRate": 3.6
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 59,
          "recommendedCount": 4,
          "recommendationRate": 6.8
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 55,
          "recommendedCount": 8,
          "recommendationRate": 14.5
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 46,
          "recommendedCount": 2,
          "recommendationRate": 4.3
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 17,
          "recommendedCount": 1,
          "recommendationRate": 5.9
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 27,
          "recommendedCount": 1,
          "recommendationRate": 3.7
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 1,
          "recommendationRate": 11.1
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 1,
          "recommendationRate": 14.3
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 12,
          "recommendedCount": 1,
          "recommendationRate": 8.3
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|power steering fluid",
      "itemName": "Power Steering Fluid",
      "checkedCount": 216,
      "recommendedCount": 9,
      "recommendationRate": 4.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 32,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 41,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 22,
          "recommendedCount": 1,
          "recommendationRate": 4.5
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 42,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 6,
          "recommendedCount": 2,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 14,
          "recommendedCount": 3,
          "recommendationRate": 21.4
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 1,
          "recommendationRate": 33.3
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|brake fluid",
      "itemName": "Brake Fluid",
      "checkedCount": 300,
      "recommendedCount": 12,
      "recommendationRate": 4,
      "isRequired": true,
      "isMediaRequired": true,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 32,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 40,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 29,
          "recommendedCount": 3,
          "recommendationRate": 10.3
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 34,
          "recommendedCount": 3,
          "recommendationRate": 8.8
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 18,
          "recommendedCount": 1,
          "recommendationRate": 5.6
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 2,
          "recommendationRate": 22.2
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 12,
          "recommendedCount": 2,
          "recommendationRate": 16.7
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|wheel bearings",
      "itemName": "Wheel Bearings",
      "checkedCount": 389,
      "recommendedCount": 15,
      "recommendationRate": 3.9,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 60,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 2,
          "recommendationRate": 3.4
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 34,
          "recommendedCount": 3,
          "recommendationRate": 8.8
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 1,
          "recommendationRate": 7.1
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 52,
          "recommendedCount": 2,
          "recommendationRate": 3.8
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 44,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 41,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 24,
          "recommendedCount": 3,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "brake inspection",
      "categoryName": "Brake Inspection",
      "itemId": "brake inspection|other notable - brake inspection",
      "itemName": "Other Notable - Brake Inspection",
      "checkedCount": 161,
      "recommendedCount": 6,
      "recommendationRate": 3.7,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 8,
          "recommendedCount": 1,
          "recommendationRate": 12.5
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 50,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 13,
          "recommendedCount": 1,
          "recommendationRate": 7.7
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 55,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 2,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|transmission fluid",
      "itemName": "Transmission Fluid",
      "checkedCount": 138,
      "recommendedCount": 5,
      "recommendationRate": 3.6,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 7,
          "recommendedCount": 2,
          "recommendationRate": 28.6
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 31,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 4,
          "recommendedCount": 1,
          "recommendationRate": 25
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|other notable - fluids & exhaust system",
      "itemName": "Other Notable - Fluids & Exhaust System",
      "checkedCount": 148,
      "recommendedCount": 5,
      "recommendationRate": 3.4,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 52,
          "recommendedCount": 1,
          "recommendationRate": 1.9
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 41,
          "recommendedCount": 3,
          "recommendationRate": 7.3
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 4,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 1,
          "recommendedCount": 1,
          "recommendationRate": 100
        }
      ]
    },
    {
      "categoryId": "road contact points",
      "categoryName": "Road Contact Points",
      "itemId": "road contact points|driveline (cv/drive shaft)",
      "itemName": "Driveline (CV/Drive Shaft)",
      "checkedCount": 399,
      "recommendedCount": 13,
      "recommendationRate": 3.3,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 61,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 59,
          "recommendedCount": 1,
          "recommendationRate": 1.7
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 34,
          "recommendedCount": 1,
          "recommendationRate": 2.9
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 53,
          "recommendedCount": 2,
          "recommendationRate": 3.8
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 44,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 44,
          "recommendedCount": 6,
          "recommendationRate": 13.6
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 25,
          "recommendedCount": 1,
          "recommendationRate": 4
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 13,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 2,
          "recommendedCount": 1,
          "recommendationRate": 50
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 1,
          "recommendationRate": 9.1
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|exterior lights - front",
      "itemName": "Exterior Lights - Front",
      "checkedCount": 499,
      "recommendedCount": 16,
      "recommendationRate": 3.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 65,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 61,
          "recommendedCount": 1,
          "recommendationRate": 1.6
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 72,
          "recommendedCount": 3,
          "recommendationRate": 4.2
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 59,
          "recommendedCount": 4,
          "recommendationRate": 6.8
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 54,
          "recommendedCount": 2,
          "recommendationRate": 3.7
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 51,
          "recommendedCount": 4,
          "recommendationRate": 7.8
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 17,
          "recommendedCount": 2,
          "recommendationRate": 11.8
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 29,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 8,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 12,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|hood / hatch supports",
      "itemName": "Hood / Hatch Supports",
      "checkedCount": 323,
      "recommendedCount": 5,
      "recommendationRate": 1.5,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 39,
          "recommendedCount": 1,
          "recommendationRate": 2.6
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 40,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 28,
          "recommendedCount": 1,
          "recommendationRate": 3.6
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 28,
          "recommendedCount": 1,
          "recommendationRate": 3.6
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 40,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 37,
          "recommendedCount": 2,
          "recommendationRate": 5.4
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 12,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 28,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|transfer case",
      "itemName": "Transfer Case",
      "checkedCount": 91,
      "recommendedCount": 1,
      "recommendationRate": 1.1,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 1,
          "recommendationRate": 2.3
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|timing belt",
      "itemName": "Timing Belt",
      "checkedCount": 100,
      "recommendedCount": 1,
      "recommendationRate": 1,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 5,
          "recommendedCount": 1,
          "recommendationRate": 20
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|horn",
      "itemName": "Horn",
      "checkedCount": 495,
      "recommendedCount": 1,
      "recommendationRate": 0.2,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 65,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 61,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 72,
          "recommendedCount": 1,
          "recommendationRate": 1.4
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 58,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 55,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 50,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 33,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 7,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "general",
      "categoryName": "General",
      "itemId": "general|hoses",
      "itemName": "Hoses",
      "checkedCount": 293,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 34,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 39,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 26,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 27,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 41,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6ef16e2762c13c4e74a",
          "checkedCount": 35,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 18,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 11,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 6,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|windshield washer fluid (topped up with 1l)",
      "itemName": "Windshield Washer Fluid (Topped up with 1L)",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6853697b67be6fa0885db63c",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "brake system road test",
      "categoryName": "Brake System Road Test",
      "itemId": "brake system road test|tire condition",
      "itemName": "Tire Condition",
      "checkedCount": 11,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 5,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "brake system road test",
      "categoryName": "Brake System Road Test",
      "itemId": "brake system road test|brake lights",
      "itemName": "Brake Lights",
      "checkedCount": 10,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 4,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "brake system road test",
      "categoryName": "Brake System Road Test",
      "itemId": "brake system road test|forward / reverse stop test",
      "itemName": "Forward / Reverse Stop Test",
      "checkedCount": 7,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "additional evaluation",
      "categoryName": "Additional Evaluation",
      "itemId": "additional evaluation|power booster",
      "itemName": "Power Booster",
      "checkedCount": 9,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|lugs or studs - front",
      "itemName": "Lugs or Studs - Front",
      "checkedCount": 8,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "fluids & exhaust system",
      "categoryName": "Fluids & Exhaust System",
      "itemId": "fluids & exhaust system|front differential",
      "itemName": "Front Differential",
      "checkedCount": 96,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369c1879008dc3582d6b7",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980a4707d5dbb9fbbf40b9",
          "checkedCount": 10,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ad21d37742e0ba6c428",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69b9550cbc00437c11fda789",
          "checkedCount": 14,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "69c12ce1694582d8824bb9fd",
          "checkedCount": 43,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67a0c9969299c50058a26bf7",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6850a6cc16e2762c13c4c093",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 9,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68515ef207fc66d00f509810",
          "checkedCount": 3,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "67980acc685b2b789c99aca3",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "68536930e34474d36154e011",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|manifolds",
      "itemName": "Manifolds",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|studs / bolts",
      "itemName": "Studs / Bolts",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|gasket / flanges",
      "itemName": "Gasket / Flanges",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|oxygen sensor front",
      "itemName": "Oxygen Sensor Front",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|oxygen sensor rear",
      "itemName": "Oxygen Sensor Rear",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|exhaust pipes - center",
      "itemName": "Exhaust Pipes - Center",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|exhaust pipes - axle",
      "itemName": "Exhaust Pipes - Axle",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|tail pipes - rear",
      "itemName": "Tail Pipes - Rear",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|accessory tips",
      "itemName": "Accessory Tips",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|hangers / brackets",
      "itemName": "Hangers / Brackets",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "exhaust evaluation",
      "categoryName": "Exhaust Evaluation",
      "itemId": "exhaust evaluation|clamps",
      "itemName": "Clamps",
      "checkedCount": 2,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|caliper hardware - front",
      "itemName": "Caliper Hardware - Front",
      "checkedCount": 8,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|seals - front",
      "itemName": "Seals - Front",
      "checkedCount": 7,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|hoses & lines - front",
      "itemName": "Hoses & Lines - Front",
      "checkedCount": 7,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|backing plates - front",
      "itemName": "Backing Plates - Front",
      "checkedCount": 7,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|wheel speed sensor - front",
      "itemName": "Wheel Speed Sensor - Front",
      "checkedCount": 7,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "front axle",
      "categoryName": "Front Axle",
      "itemId": "front axle|wheel bearings - front",
      "itemName": "Wheel Bearings - Front",
      "checkedCount": 7,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6853695c9bcb64e20a4465b1",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    },
    {
      "categoryId": "rear axle",
      "categoryName": "Rear Axle",
      "itemId": "rear axle|caliper hardware - rear",
      "itemName": "Caliper Hardware - Rear",
      "checkedCount": 6,
      "recommendedCount": 0,
      "recommendationRate": 0,
      "isRequired": false,
      "isMediaRequired": false,
      "mechanicCells": [
        {
          "mechanicId": "68dadfd0153f4b5356be7660",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "6705c5885ca9fa0045e3b8f5",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369031e239a48df552ba9",
          "checkedCount": 1,
          "recommendedCount": 0,
          "recommendationRate": 0
        },
        {
          "mechanicId": "685369a130be6d64c1dda05a",
          "checkedCount": 2,
          "recommendedCount": 0,
          "recommendationRate": 0
        }
      ]
    }
  ],
  "itemRowsMeta": {
    "page": 1,
    "pageSize": 500,
    "total": 109,
    "totalPages": 1
  },
  "outliers": [
    {
      "itemId": "rear axle|pads or shoes - driver rear",
      "itemName": "Pads or Shoes - Driver Rear",
      "categoryName": "Rear Axle",
      "recommendationRate": 70.6,
      "checkedCount": 17,
      "kind": "high_recommendation"
    },
    {
      "itemId": "rear axle|rotor or drum - driver rear",
      "itemName": "Rotor or Drum - Driver Rear",
      "categoryName": "Rear Axle",
      "recommendationRate": 68.8,
      "checkedCount": 16,
      "kind": "high_recommendation"
    },
    {
      "itemId": "rear axle|pads or shoes - passenger rear",
      "itemName": "Pads or Shoes - Passenger Rear",
      "categoryName": "Rear Axle",
      "recommendationRate": 66.7,
      "checkedCount": 21,
      "kind": "high_recommendation"
    },
    {
      "itemId": "rear axle|rotor or drum - passenger rear",
      "itemName": "Rotor or Drum - Passenger Rear",
      "categoryName": "Rear Axle",
      "recommendationRate": 63.2,
      "checkedCount": 19,
      "kind": "high_recommendation"
    },
    {
      "itemId": "exhaust evaluation|accessory tips",
      "itemName": "Accessory Tips",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|catalytic converters",
      "itemName": "Catalytic Converters",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 50,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|clamps",
      "itemName": "Clamps",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|exhaust pipes - axle",
      "itemName": "Exhaust Pipes - Axle",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|exhaust pipes - center",
      "itemName": "Exhaust Pipes - Center",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|exhaust pipes - front",
      "itemName": "Exhaust Pipes - Front",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 50,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|exhaust pipes - rear",
      "itemName": "Exhaust Pipes - Rear",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 50,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|gasket / flanges",
      "itemName": "Gasket / Flanges",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|hangers / brackets",
      "itemName": "Hangers / Brackets",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    },
    {
      "itemId": "exhaust evaluation|manifolds",
      "itemName": "Manifolds",
      "categoryName": "Exhaust Evaluation",
      "recommendationRate": 0,
      "checkedCount": 2,
      "kind": "low_completion"
    }
  ],
  "dataQuality": {
    "unassignedCount": 24,
    "lowSampleItemIds": [
      "fluids & exhaust system|windshield washer fluid (topped up with 1l)",
      "exhaust evaluation|manifolds",
      "exhaust evaluation|studs / bolts",
      "exhaust evaluation|gasket / flanges",
      "exhaust evaluation|oxygen sensor front",
      "exhaust evaluation|oxygen sensor rear",
      "exhaust evaluation|catalytic converters",
      "exhaust evaluation|exhaust pipes - front",
      "exhaust evaluation|exhaust pipes - center",
      "exhaust evaluation|exhaust pipes - axle",
      "exhaust evaluation|exhaust pipes - rear",
      "exhaust evaluation|tail pipes - rear",
      "exhaust evaluation|accessory tips",
      "exhaust evaluation|hangers / brackets",
      "exhaust evaluation|clamps",
      "parking brake|parking brake drum in rotor",
      "parking brake|parking brake cables",
      "general|other notable"
    ],
    "hasGaps": false
  }
};
