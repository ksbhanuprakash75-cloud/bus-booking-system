import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
const paths = [
  { source: 'Bengaluru', destination: 'Chennai', distance: 346, operator: 'Southern Express', bus: 'Volvo 9600', type: 'AC Sleeper', fare: 129900, hour: 21 },
  { source: 'Hyderabad', destination: 'Bengaluru', distance: 570, operator: 'Deccan Lines', bus: 'Scania Multi-axle', type: 'AC Sleeper', fare: 159900, hour: 20 },
  { source: 'Mumbai', destination: 'Pune', distance: 149, operator: 'Coastal Travels', bus: 'Volvo B11R', type: 'AC Seater', fare: 69900, hour: 18 },
  { source: 'Pune', destination: 'Mumbai', distance: 149, operator: 'Coastal Travels', bus: 'Volvo B11R', type: 'AC Seater', fare: 69900, hour: 19 },
];
async function main() {
  for (let index = 0; index < paths.length; index++) {
    const path = paths[index];
    const route = await db.route.upsert({
      where: { source_destination: { source: path.source, destination: path.destination } },
      update: { distance: path.distance },
      create: { source: path.source, destination: path.destination, distance: path.distance },
    });
    let bus = await db.bus.findFirst({ where: { name: path.bus, operator: path.operator } });
    if (!bus) bus = await db.bus.create({ data: { name: path.bus, operator: path.operator, busType: path.type, amenities: ['Wi-Fi', 'Charging point', 'Blanket', 'Live tracking'], seatCount: 30 } });
    const departure = new Date();
    departure.setDate(departure.getDate() + index + 1);
    departure.setHours(path.hour, 30, 0, 0);
    const existing = await db.schedule.findFirst({ where: { busId: bus.id, routeId: route.id, departure } });
    if (existing) continue;
    const arrival = new Date(departure);
    arrival.setHours(arrival.getHours() + (path.distance < 200 ? 3 : path.distance > 500 ? 9 : 7));
    await db.schedule.create({
      data: {
        busId: bus.id, routeId: route.id, departure, arrival, fare: path.fare,
        seats: { create: Array.from({ length: 30 }, (_, i) => ({ number: `${i < 15 ? 'L' : 'U'}${String(i % 15 + 1).padStart(2, '0')}`, type: 'Sleeper' })) },
      },
    });
  }
  console.log('Seeded Routewise sample routes and schedules.');
}
main().finally(() => db.$disconnect());
