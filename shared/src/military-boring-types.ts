/**
 * Boring aircraft types to skip (trainers, transports, business jets used by military)
 * These are not interesting for notifications even though they might be military-operated
 */
export const BORING_AIRCRAFT_TYPES = [
  'A319', // Airbus A319 (commercial airliner)
  'A320', // Airbus A320 (commercial airliner)
  'A20N', // Airbus A320neo (commercial airliner)
  'A321', // Airbus A321 (commercial airliner)
  'A21N', // Airbus A321neo (commercial airliner)
  'A330', // Airbus A330 (commercial airliner)
  'A332', // Airbus A330-200
  'A333', // Airbus A330-300
  'A339', // Airbus A330-900neo
  'A350', // Airbus A350 (commercial airliner)
  'A359', // Airbus A350-900
  'A35K', // Airbus A350-1000
  'B737', // Boeing 737 (commercial airliner)
  'B738', // Boeing 737-800 (commercial airliner)
  'B739', // Boeing 737-900 (commercial airliner)
  'B37M', // Boeing 737 MAX (commercial airliner)
  'B38M', // Boeing 737 MAX 8 (commercial airliner)
  'B39M', // Boeing 737 MAX 9 (commercial airliner)
  'B763', // Boeing 767-300
  'B764', // Boeing 767-400
  'B772', // Boeing 777-200
  'B773', // Boeing 777-300
  'B77L', // Boeing 777-200LR
  'B77W', // Boeing 777-300ER
  'B788', // Boeing 787-8
  'B789', // Boeing 787-9
  'B78X', // Boeing 787-10
  'B190', // Beechcraft 1900
  'B200', // Beechcraft Super King Air 200 (alternate ICAO code)
  'B300', // Beechcraft Super King Air 300 (alternate ICAO code)
  'B350', // Beechcraft King Air 350 (alternate ICAO code)
  'BE20', // Beechcraft King Air (trainer/transport)
  'BE30', // Beechcraft Super King Air
  'BE35', // Beechcraft Bonanza
  'BE36', // Beechcraft Bonanza
  'BE40', // Beechcraft T-1 Jayhawk (trainer)
  'BE45', // Beechcraft T-6 Texan II (trainer)
  'BE9L', // Beechcraft King Air
  'BE9T', // Beechcraft King Air
  'C172', // Cessna 172 (basic trainer)
  'C182', // Cessna 182
  'C208', // Cessna Caravan (utility)
  'C25A', // Cessna Citation (business jet)
  'C25B', // Cessna Citation
  'C25C', // Cessna Citation
  'C501', // Cessna Citation
  'C510', // Cessna Citation Mustang
  'C525', // Cessna CitationJet
  'C550', // Cessna Citation II
  'C551', // Cessna Citation II/SP
  'C560', // Cessna Citation V
  'C56X', // Cessna Citation Excel
  'C650', // Cessna Citation III/VI/VII
  'C680', // Cessna Citation Sovereign
  'C750', // Cessna Citation X
  'CL30', // Bombardier Challenger 300
  'CL35', // Bombardier Challenger 350
  'CL60', // Bombardier Challenger 600/601/604/605
  'CRJ1', // Bombardier CRJ100/200
  'CRJ2', // Bombardier CRJ200
  'CRJ7', // Bombardier CRJ700
  'CRJ9', // Bombardier CRJ900
  'CRJX', // Bombardier CRJ1000
  'DHC6', // De Havilland Twin Otter (utility)
  'DHC8', // De Havilland Dash 8 (transport)
  'E50P', // Embraer Phenom 100
  'E55P', // Embraer Phenom 300
  'FA7X', // Dassault Falcon 7X
  'FA10', // Dassault Falcon 10
  'FA20', // Dassault Falcon 20
  'FA50', // Dassault Falcon 50
  'FA8X', // Dassault Falcon 8X
  'FA2T', // Dassault Falcon 2000
  'F2TH', // Dassault Falcon 2000 (alternate ICAO code)
  'F900', // Dassault Falcon 900
  'E35L', // Embraer Legacy 600/650
  'GLF2', // Gulfstream II
  'GLF3', // Gulfstream III
  'H25B', // Hawker 800
  'GL5T', // Gulfstream V
  'GLEX', // Bombardier Global Express
  'GLF4', // Gulfstream IV
  'GLF5', // Gulfstream V
  'GLF6', // Gulfstream G650
  'GLHF', // Gulfstream 100/150
  'LJ24', // Learjet 24
  'LJ25', // Learjet 25
  'LJ31', // Learjet 31
  'LJ35', // Learjet 35/36 (used as trainers)
  'LJ40', // Learjet 40
  'LJ45', // Learjet 45
  'LJ55', // Learjet 55
  'LJ60', // Learjet 60
  'P28A', // Piper PA-28 Cherokee (basic trainer)
  'PC12', // Pilatus PC-12 (utility)
  'PC21', // Pilatus PC-21 (trainer)
  'PC24', // Pilatus PC-24 (jet trainer)
  'PC6', // Pilatus Porter (utility)
  'PC9', // Pilatus PC-9 (trainer)
  'SF50', // Cirrus SF50 Vision Jet
  'SW4', // Fairchild Swearingen Metroliner / C-26
  'TEX2', // Raytheon/Beechcraft T-6 Texan II (trainer)
  'C295', // Airbus C295 transport
  'D328', // Dornier 328
  'E110', // Embraer Bandeirante
  'CN35', // CASA CN-235 transport
  'T134', // Tupolev Tu-134 (old transport)
  'T154', // Tupolev Tu-154 (old transport)
  'T37', // Northrop T-37 Tweet (trainer)
  'T38', // Northrop T-38 Talon (trainer)
  'A109', // Agusta A109 (liaison/VIP)
  'A139', // AgustaWestland AW139 (liaison/VIP)
  // Helicopters — liaison/training/utility types used by military (not combat)
  'AS50', // Aérospatiale AS350 Ecureuil / H125 (utility)
  'AS55', // Aérospatiale AS355 Twin Ecureuil (utility)
  'AS65', // Aérospatiale AS365 Dauphin / HH-65 (liaison)
  'B06',  // Bell 206 JetRanger (training/liaison)
  'B212', // Bell 212 (utility transport)
  'B407', // Bell 407 (utility)
  'BK17', // MBB/Airbus BK117 (utility/liaison)
  'EC20', // SA341/SA342 Gazelle (old trainer/liaison)
  'EC35', // Eurocopter EC135 / H135 (training/police)
  'EC45', // Eurocopter EC145 / H145 (utility/liaison)
  'EC55', // Eurocopter EC155 / H155 (medium utility)
  'H125', // Airbus H125 (utility)
  'H135', // Airbus H135 (training)
  'H145', // Airbus H145 (utility/liaison)
  'MD52', // MD520N (utility)
  'MD53', // MD530 (utility)
  'R22',  // Robinson R22 (basic trainer)
  'R44',  // Robinson R44 (trainer)
  'R66',  // Robinson R66 (trainer)
  'S300', // Schweizer 300 (training)
  'S76',  // Sikorsky S-76 (VIP/liaison)
];
