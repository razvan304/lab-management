import "dotenv/config";
import { PrismaClient, Role, EquipmentStatus, BookingStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashSync } from "bcryptjs";
import { addDays, subDays, addHours } from "date-fns";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  console.log("🌱 Seeding database...");

  // Clean existing data
  await prisma.booking.deleteMany();
  await prisma.maintenanceLog.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.laboratory.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@lab.com",
      passwordHash: hashSync("admin123", 10),
      role: Role.ADMIN,
    },
  });

  const user1 = await prisma.user.create({
    data: {
      name: "Maria Popescu",
      email: "maria@student.com",
      passwordHash: hashSync("user123", 10),
      role: Role.USER,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: "Ion Ionescu",
      email: "ion@student.com",
      passwordHash: hashSync("user123", 10),
      role: Role.USER,
    },
  });

  await prisma.user.create({
    data: {
      name: "Profesor User",
      email: "profesor@lab.com",
      passwordHash: hashSync("prof123", 10),
      role: Role.PROFESSOR,
    },
  });

  // Create laboratories
  const lab1 = await prisma.laboratory.create({
    data: {
      name: "Chemistry Lab A",
      location: "Building A, Room 101",
      description: "General chemistry laboratory equipped for organic and inorganic experiments.",
    },
  });

  const lab2 = await prisma.laboratory.create({
    data: {
      name: "Physics Lab B",
      location: "Building B, Room 205",
      description: "Physics laboratory for optics, mechanics, and thermodynamics experiments.",
    },
  });

  const lab3 = await prisma.laboratory.create({
    data: {
      name: "Electronics Lab C",
      location: "Building C, Room 312",
      description: "Electronics and electrical engineering laboratory with advanced measurement instruments.",
    },
  });

  // Create equipment
  const equipment = await Promise.all([
    prisma.equipment.create({
      data: {
        name: "Digital Oscilloscope",
        inventoryCode: "ELEC-001",
        category: "Measurement",
        description: "4-channel digital oscilloscope with 200MHz bandwidth.",
        technicalSpecifications: "Bandwidth: 200MHz, Channels: 4, Sample Rate: 2 GSa/s",
        usageInstructions: "Power on, connect probes, select channel, adjust timebase and voltage scale.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab3.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Spectrophotometer UV-Vis",
        inventoryCode: "CHEM-001",
        category: "Analysis",
        description: "UV-Visible spectrophotometer for absorbance and transmittance measurements.",
        technicalSpecifications: "Wavelength range: 190-1100nm, Bandwidth: 1.8nm",
        usageInstructions: "Warm up 15 minutes, calibrate with blank, insert cuvette, measure at desired wavelength.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab1.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Analytical Balance",
        inventoryCode: "CHEM-002",
        category: "Measurement",
        description: "High precision analytical balance with 0.0001g readability.",
        technicalSpecifications: "Capacity: 220g, Readability: 0.0001g, Linearity: ±0.0002g",
        usageInstructions: "Level the balance, close draft shield, tare, place sample gently, record reading.",
        status: EquipmentStatus.BOOKED,
        laboratoryId: lab1.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Function Generator",
        inventoryCode: "ELEC-002",
        category: "Signal Generation",
        description: "Dual-channel arbitrary waveform generator.",
        technicalSpecifications: "Frequency: 1μHz - 60MHz, Waveforms: Sine, Square, Ramp, Pulse, Arbitrary",
        usageInstructions: "Select output channel, set waveform type, adjust frequency and amplitude, enable output.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab3.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Rotary Evaporator",
        inventoryCode: "CHEM-003",
        category: "Separation",
        description: "Rotary evaporator for efficient solvent removal under reduced pressure.",
        technicalSpecifications: "Bath temperature: up to 180°C, Rotation: 10-280 rpm, Flask volume: 50-3000 mL",
        usageInstructions: "Set bath temperature, attach flask, start rotation, apply vacuum gradually.",
        status: EquipmentStatus.MAINTENANCE,
        laboratoryId: lab1.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Laser Interferometer",
        inventoryCode: "PHYS-001",
        category: "Optics",
        description: "Helium-Neon laser interferometer for precise distance and displacement measurements.",
        technicalSpecifications: "Wavelength: 632.8nm, Resolution: 1nm, Range: 40m",
        usageInstructions: "Align laser with retroreflector, calibrate zero point, begin measurement.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab2.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Digital Multimeter",
        inventoryCode: "ELEC-003",
        category: "Measurement",
        description: "6.5 digit digital multimeter with high accuracy.",
        technicalSpecifications: "DC Voltage: 0.1μV - 1000V, Resistance: 0.1mΩ - 100MΩ",
        usageInstructions: "Select measurement function, connect test leads, select range or auto-range.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab3.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Centrifuge",
        inventoryCode: "CHEM-004",
        category: "Separation",
        description: "High-speed microcentrifuge for sample separation.",
        technicalSpecifications: "Speed: 200-14,800 rpm, RCF: up to 21,000 x g, Capacity: 24 x 1.5/2.0 mL",
        usageInstructions: "Balance samples, close lid securely, set speed and time, start run.",
        status: EquipmentStatus.INACTIVE,
        laboratoryId: lab1.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Optical Bench",
        inventoryCode: "PHYS-002",
        category: "Optics",
        description: "1.5m precision optical bench with carriers and components.",
        technicalSpecifications: "Length: 1500mm, Rail profile: triangular, Graduation: 1mm",
        usageInstructions: "Mount components on carriers, align along optical axis, secure at measured positions.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab2.id,
      },
    }),
    prisma.equipment.create({
      data: {
        name: "Power Supply Unit",
        inventoryCode: "ELEC-004",
        category: "Power",
        description: "Triple output programmable DC power supply.",
        technicalSpecifications: "Output 1&2: 0-30V/0-3A, Output 3: 5V/3A, Total power: 195W",
        usageInstructions: "Connect load, set voltage and current limits, enable output. Always turn off before disconnecting.",
        status: EquipmentStatus.AVAILABLE,
        laboratoryId: lab3.id,
      },
    }),
  ]);

  const now = new Date();

  // Create bookings
  await Promise.all([
    // Past booking (completed)
    prisma.booking.create({
      data: {
        equipmentId: equipment[0].id,
        userId: user1.id,
        startDateTime: subDays(now, 7),
        endDateTime: subDays(now, 6),
        purpose: "Signal analysis lab exercise",
        status: BookingStatus.COMPLETED,
      },
    }),
    // Current booking (approved, ongoing)
    prisma.booking.create({
      data: {
        equipmentId: equipment[2].id,
        userId: user1.id,
        startDateTime: subDays(now, 1),
        endDateTime: addDays(now, 1),
        purpose: "Gravimetric analysis experiment",
        status: BookingStatus.APPROVED,
      },
    }),
    // Future booking
    prisma.booking.create({
      data: {
        equipmentId: equipment[0].id,
        userId: user2.id,
        startDateTime: addDays(now, 2),
        endDateTime: addDays(now, 3),
        purpose: "Digital signal processing project",
        status: BookingStatus.APPROVED,
      },
    }),
    // Future booking
    prisma.booking.create({
      data: {
        equipmentId: equipment[5].id,
        userId: user1.id,
        startDateTime: addDays(now, 3),
        endDateTime: addDays(now, 4),
        purpose: "Interferometry measurements for thesis",
        status: BookingStatus.APPROVED,
      },
    }),
    // Cancelled booking
    prisma.booking.create({
      data: {
        equipmentId: equipment[1].id,
        userId: user2.id,
        startDateTime: addDays(now, 1),
        endDateTime: addHours(addDays(now, 1), 4),
        purpose: "Spectrophotometry practice",
        status: BookingStatus.CANCELLED,
      },
    }),
    // Pending booking
    prisma.booking.create({
      data: {
        equipmentId: equipment[3].id,
        userId: user2.id,
        startDateTime: addDays(now, 5),
        endDateTime: addDays(now, 6),
        purpose: "Waveform generation experiment",
        status: BookingStatus.PENDING,
      },
    }),
  ]);

  // Create maintenance log
  await prisma.maintenanceLog.create({
    data: {
      equipmentId: equipment[4].id,
      title: "Vacuum pump replacement",
      description: "The vacuum pump is leaking and needs to be replaced. Ordered new pump, expected delivery in 5 days.",
      startDate: subDays(now, 3),
      endDate: addDays(now, 4),
      createdById: admin.id,
    },
  });

  console.log("✅ Seed data created successfully!");
  console.log(`   - ${4} users (1 admin, 1 professor, 2 regular)`);
  console.log(`   - ${3} laboratories`);
  console.log(`   - ${10} equipment items`);
  console.log(`   - ${6} bookings`);
  console.log(`   - ${1} maintenance log`);
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
