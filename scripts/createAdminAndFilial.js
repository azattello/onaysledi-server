const mongoose = require('mongoose');
const config = require('config');
const User = require('../models/User');
const Filial = require('../models/Filial');

const adminData = {
  phone: 87478649337,
  password: 'qwerty04',
  name: 'Azat',
  surname: 'Abdykali',
  role: 'admin'
};

const filialData = {
  filialText: 'Основной филиал',
  filialName: 'Основной филиал',
  filialAddress: 'Основной адрес'
};

function getSimpleFilialId() {
  return String(Math.floor(Math.random() * 90) + 10);
}

function getSimpleFilialPhone() {
  // Простой случайный номер, который не совпадает с админом
  const base = 87000000010;
  return base + Math.floor(Math.random() * 90);
}

async function main() {
  await mongoose.connect(config.get('dbUrl'));

  console.log('Connected to MongoDB');

  const existingAdmin = await User.findOne({ phone: adminData.phone });
  if (existingAdmin) {
    console.log(`Admin уже существует: ${existingAdmin.phone}`);
  } else {
    const admin = new User({
      phone: adminData.phone,
      password: adminData.password,
      name: adminData.name,
      surname: adminData.surname,
      role: adminData.role,
      createdAt: new Date()
    });

    await admin.save();
    console.log(`Admin создан: ${adminData.phone} / ${adminData.password}`);
  }

  let branchPhone = getSimpleFilialPhone();
  let branchUser = await User.findOne({ phone: branchPhone });

  while (branchUser) {
    branchPhone = getSimpleFilialPhone();
    branchUser = await User.findOne({ phone: branchPhone });
  }

  const filialId = getSimpleFilialId();
  let existsFilial = await Filial.findOne({ filialId });
  let tries = 0;
  while (existsFilial && tries < 20) {
    tries += 1;
    const nextId = getSimpleFilialId();
    if (!await Filial.findOne({ filialId: nextId })) {
      break;
    }
  }

  const branch = new User({
    phone: branchPhone,
    password: '1234',
    name: 'Основной',
    surname: 'Филиал',
    role: 'filial',
    selectedFilial: filialData.filialText,
    createdAt: new Date()
  });

  await branch.save();

  const filial = new Filial({
    filialId,
    filialText: filialData.filialText,
    filialName: filialData.filialName,
    userPhone: branchPhone,
    filialAddress: filialData.filialAddress,
    userId: branch._id
  });

  await filial.save();

  console.log('Филиал создан:');
  console.log(`  filialId: ${filialId}`);
  console.log(`  userPhone: ${branchPhone}`);
  console.log(`  password: 1234`);
  console.log('Готово.');

  await mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
