import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data in correct order
  await prisma.notification.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.notificationPreference.deleteMany();
  await prisma.systemLog.deleteMany();
  await prisma.user.deleteMany();

  console.log('🗑️  Cleared existing data');

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: 'admin@campus.edu',
      passwordHash: adminPassword,
      role: 'ADMIN',
      phone: '+1-555-0100',
      deviceToken: 'admin-device-token-001',
    },
  });
  console.log(`✅ Created Admin: ${admin.email}`);

  // Create Student 1
  const student1Password = await bcrypt.hash('student123', 10);
  const student1 = await prisma.user.create({
    data: {
      name: 'Alice Johnson',
      email: 'student1@campus.edu',
      passwordHash: student1Password,
      role: 'STUDENT',
      phone: '+1-555-0101',
      deviceToken: 'student1-device-token-001',
      preferences: {
        create: [
          { channel: 'EMAIL' },
          { channel: 'PUSH' },
        ],
      },
    },
  });
  console.log(`✅ Created Student 1: ${student1.email}`);

  // Create Student 2
  const student2Password = await bcrypt.hash('student123', 10);
  const student2 = await prisma.user.create({
    data: {
      name: 'Bob Williams',
      email: 'student2@campus.edu',
      passwordHash: student2Password,
      role: 'STUDENT',
      phone: '+1-555-0102',
      deviceToken: 'student2-device-token-002',
      preferences: {
        create: [
          { channel: 'SMS' },
          { channel: 'EMAIL' },
        ],
      },
    },
  });
  console.log(`✅ Created Student 2: ${student2.email}`);

  // Create Teacher
  const teacherPassword = await bcrypt.hash('teacher123', 10);
  const teacher = await prisma.user.create({
    data: {
      name: 'Dr. Carol Smith',
      email: 'teacher1@campus.edu',
      passwordHash: teacherPassword,
      role: 'TEACHER',
      phone: '+1-555-0103',
      deviceToken: 'teacher1-device-token-001',
      preferences: {
        create: [
          { channel: 'EMAIL' },
          { channel: 'PUSH' },
          { channel: 'SMS' },
        ],
      },
    },
  });
  console.log(`✅ Created Teacher: ${teacher.email}`);

  // Create sample announcements
  const examAnnouncement = await prisma.announcement.create({
    data: {
      title: 'Midterm Exam Schedule - CS301',
      description: 'The midterm examination for Computer Science 301 has been scheduled. All students must bring their student ID and necessary stationery.',
      type: 'EXAM',
      status: 'PUBLISHED',
      extraData: {
        examDate: '2026-06-15T09:00:00Z',
        courseCode: 'CS301',
      },
      affectedRoles: ['STUDENT', 'TEACHER'],
      createdById: admin.id,
      publishedAt: new Date(),
    },
  });

  const eventAnnouncement = await prisma.announcement.create({
    data: {
      title: 'Annual Campus Cultural Festival 2026',
      description: 'Join us for the Annual Campus Cultural Festival featuring performances, exhibitions, food stalls, and much more! All students, teachers, and staff are welcome.',
      type: 'EVENT',
      status: 'PUBLISHED',
      extraData: {
        eventDate: '2026-06-20T10:00:00Z',
        location: 'Main Campus Auditorium & Grounds',
      },
      affectedRoles: ['STUDENT', 'TEACHER'],
      createdById: teacher.id,
      publishedAt: new Date(),
    },
  });

  const libraryAnnouncement = await prisma.announcement.create({
    data: {
      title: 'Library Extended Hours During Finals Week',
      description: 'The university library will be open 24/7 during finals week to accommodate student study needs. Additional resources and quiet study zones will be available.',
      type: 'LIBRARY',
      status: 'PUBLISHED',
      extraData: {
        effectiveDate: '2026-06-10T00:00:00Z',
      },
      affectedRoles: ['STUDENT', 'TEACHER'],
      createdById: admin.id,
      publishedAt: new Date(),
    },
  });

  const foodMenuAnnouncement = await prisma.announcement.create({
    data: {
      title: 'Special Ramadan Menu - Campus Cafeteria',
      description: 'The campus cafeteria will offer a special menu during the upcoming week featuring traditional dishes. Pre-registration is recommended.',
      type: 'FOOD_MENU',
      status: 'PUBLISHED',
      extraData: {
        menuDate: '2026-06-01T00:00:00Z',
      },
      affectedRoles: ['STUDENT'],
      createdById: admin.id,
      publishedAt: new Date(),
    },
  });

  const draftAnnouncement = await prisma.announcement.create({
    data: {
      title: 'Upcoming Semester Registration Period',
      description: 'Course registration for the upcoming semester will open soon. Please check the academic calendar for exact dates.',
      type: 'EVENT',
      status: 'DRAFT',
      extraData: {
        eventDate: '2026-07-01T08:00:00Z',
        location: 'Online Portal',
      },
      affectedRoles: ['STUDENT', 'TEACHER'],
      createdById: teacher.id,
    },
  });

  console.log('✅ Created sample announcements');

  // Create sample notifications for published announcements
  const publishedAnnouncements = [examAnnouncement, eventAnnouncement, libraryAnnouncement];
  const allObservers = [student1, student2, teacher];

  for (const announcement of publishedAnnouncements) {
    for (const user of allObservers) {
      const preferences = await prisma.notificationPreference.findMany({
        where: { userId: user.id },
      });

      for (const pref of preferences) {
        let message = '';
        if (pref.channel === 'EMAIL') {
          message = `[EMAIL] New announcement: "${announcement.title}"`;
        } else if (pref.channel === 'SMS') {
          message = `[SMS] SCANMS: ${announcement.title.substring(0, 80)}`;
        } else {
          message = `[PUSH] 🔔 ${announcement.title}`;
        }

        await prisma.notification.create({
          data: {
            userId: user.id,
            announcementId: announcement.id,
            channel: pref.channel,
            message,
            status: 'SENT',
          },
        });
      }
    }
  }

  // Food Menu only for students
  const foodObservers = [student1, student2];
  for (const user of foodObservers) {
    const preferences = await prisma.notificationPreference.findMany({
      where: { userId: user.id },
    });

    for (const pref of preferences) {
      await prisma.notification.create({
        data: {
          userId: user.id,
          announcementId: foodMenuAnnouncement.id,
          channel: pref.channel,
          message: `[${pref.channel}] New Food Menu: ${foodMenuAnnouncement.title}`,
          status: 'SENT',
        },
      });
    }
  }

  console.log('✅ Created sample notifications');

  // Seed system logs
  await prisma.systemLog.createMany({
    data: [
      { level: 'INFO', message: 'SCANMS application started successfully' },
      { level: 'INFO', message: `User login: admin@campus.edu` },
      { level: 'INFO', message: `Announcement published: "${examAnnouncement.title}"` },
      { level: 'INFO', message: `Notifications dispatched for announcement ID: ${examAnnouncement.id}` },
      { level: 'WARN', message: 'High notification volume detected - 9 notifications dispatched' },
      { level: 'INFO', message: `Announcement published: "${eventAnnouncement.title}"` },
      { level: 'INFO', message: `Announcement published: "${libraryAnnouncement.title}"` },
    ],
  });

  console.log('✅ Created sample system logs');

  console.log('\n🎉 Database seed completed successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('  Admin:    admin@campus.edu    / admin123');
  console.log('  Student1: student1@campus.edu / student123');
  console.log('  Student2: student2@campus.edu / student123');
  console.log('  Teacher:  teacher1@campus.edu / teacher123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
