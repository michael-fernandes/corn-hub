import type { Volcano } from "./lib/types";

export const VOLCANOES: Volcano[] = [
  {
    name: "Mt. Rainier", elev: 14411,
    lat: 46.8523, lon: -121.7603,
    routes: [
      { name: "Fuhrer Finger",          th: 5400, top: 14411, aspect: "S"  },
      { name: "Kautz Glacier",          th: 5400, top: 14411, aspect: "SW" },
      { name: "Emmons Glacier",         th: 4400, top: 14411, aspect: "E"  },
      { name: "Disappointment Cleaver", th: 5400, top: 14411, aspect: "SE" },
      { name: "Muir Snowfield (to Muir)", th: 5400, top: 10080, aspect: "S" },
      { name: "Interglacier (to Steamboat Prow)", th: 4400, top: 9700, aspect: "E" },
    ],
  },
  {
    name: "Mt. Hood", elev: 11249,
    lat: 45.3735, lon: -121.6959,
    routes: [
      { name: "South Side / Hogsback", th: 6000, top: 11249, aspect: "S"  },
      { name: "Old Chute",             th: 6000, top: 11249, aspect: "S"  },
      { name: "Wy'east Face",          th: 6000, top: 11249, aspect: "SE" },
      { name: "Cooper Spur",           th: 5800, top: 11249, aspect: "NE" },
      { name: "Sunshine Route",        th: 5800, top: 11249, aspect: "N"  },
    ],
  },
  {
    name: "Mt. Adams", elev: 12281,
    lat: 46.2024, lon: -121.4909,
    routes: [
      { name: "South Spur",      th: 5600, top: 12281, aspect: "S"  },
      { name: "SW Chutes",       th: 5600, top: 12281, aspect: "SW" },
      { name: "Mazama Glacier",  th: 5600, top: 12281, aspect: "SE" },
      { name: "North Ridge",     th: 5600, top: 12281, aspect: "N"  },
    ],
  },
  {
    name: "Mt. Baker", elev: 10781,
    lat: 48.7768, lon: -121.8145,
    routes: [
      { name: "Coleman-Deming",     th: 3700, top: 10781, aspect: "SW" },
      { name: "Easton Glacier",     th: 3300, top: 10781, aspect: "S"  },
      { name: "Squak Glacier",      th: 3300, top: 10781, aspect: "SE" },
      { name: "Park Glacier",       th: 4500, top: 10781, aspect: "NE" },
      { name: "Coleman Headwall",   th: 3700, top: 10781, aspect: "NW" },
    ],
  },
  {
    name: "Mt. St. Helens", elev: 8366,
    lat: 46.1912, lon: -122.1944,
    routes: [
      { name: "Worm Flows",                     th: 2700, top: 8366, aspect: "S"  },
      { name: "Monitor Ridge",                  th: 3700, top: 8366, aspect: "S"  },
      { name: "Swift Glacier (skiers' left)",   th: 2700, top: 8366, aspect: "SE" },
    ],
  },
  {
    name: "Glacier Peak", elev: 10541,
    lat: 48.1116, lon: -121.1145,
    routes: [
      { name: "Sitkum Glacier",         th: 4400, top: 10541, aspect: "W"  },
      { name: "Cool Glacier",           th: 6200, top: 10541, aspect: "SE" },
      { name: "Gerdine/Cool Headwall",  th: 6200, top: 10541, aspect: "S"  },
      { name: "Ptarmigan Glacier",      th: 6200, top: 10541, aspect: "N"  },
    ],
  },
  {
    name: "Mt. Shasta", elev: 14179,
    lat: 41.4092, lon: -122.1949,
    routes: [
      { name: "Avalanche Gulch",        th: 6900, top: 14179, aspect: "S"  },
      { name: "Casaval Ridge",          th: 6900, top: 14179, aspect: "SW" },
      { name: "Clear Creek",            th: 6700, top: 14179, aspect: "SE" },
      { name: "Hotlum-Bolam Ridge",     th: 7000, top: 14179, aspect: "N"  },
      { name: "Hotlum-Wintun Ridge",    th: 7000, top: 14179, aspect: "E"  },
      { name: "Whitney Glacier",        th: 7000, top: 14179, aspect: "NW" },
    ],
  },
  {
    name: "Mt. Jefferson", elev: 10497,
    lat: 44.6743, lon: -121.7993,
    routes: [
      { name: "Whitewater Glacier",       th: 4800, top: 10497, aspect: "E" },
      { name: "Jefferson Park Glacier",   th: 4400, top: 10497, aspect: "N" },
      { name: "South Ridge",              th: 4800, top: 10497, aspect: "S" },
    ],
  },
  {
    name: "South Sister", elev: 10358,
    lat: 44.1035, lon: -121.7689,
    routes: [
      { name: "Devil's Lake / South Ridge", th: 5450, top: 10358, aspect: "S"  },
      { name: "Prouty Glacier",             th: 5450, top: 10358, aspect: "E"  },
      { name: "Lewis Glacier",              th: 5450, top: 10358, aspect: "SE" },
      { name: "Clark Glacier",              th: 5450, top: 10358, aspect: "SW" },
    ],
  },
  {
    name: "Middle Sister", elev: 10047,
    lat: 44.1742, lon: -121.7716,
    routes: [
      { name: "Hayden Glacier",   th: 5800, top: 10047, aspect: "E"  },
      { name: "North Ridge",      th: 5800, top: 10047, aspect: "N"  },
      { name: "Diller Glacier",   th: 5800, top: 10047, aspect: "SE" },
    ],
  },
  {
    name: "Mt. McLoughlin", elev: 9495,
    lat: 42.4452, lon: -122.3158,
    routes: [
      { name: "East Ridge",  th: 5600, top: 9495, aspect: "E" },
      { name: "Sikes Creek", th: 5400, top: 9495, aspect: "S" },
    ],
  },
  {
    name: "Lassen Peak", elev: 10457,
    lat: 40.4881, lon: -121.5049,
    routes: [
      { name: "Standard Route",    th: 8500, top: 10457, aspect: "SE" },
      { name: "Bumpass / SE Bowl", th: 8500, top: 10457, aspect: "E"  },
    ],
  },
];
