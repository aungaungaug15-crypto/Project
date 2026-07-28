const PhoneNumber = require('../models/PhoneNumber');
const SMS = require('../models/SMS');

// Dashboard - Active ဖြစ်နေသော Country များ စာရင်းပြရန်
exports.getDashboard = async (req, res) => {
  try {
    const countries = await PhoneNumber.distinct('country', { isActive: true });
    res.render('dashboard', {
      title: 'Dashboard - TempSMS Express',
      countries,
      user: req.session // Session ထဲမှ User data (role အပါအဝင်) ကို Template သို့ ပို့ပေးခြင်း
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

// Country အလိုက် ဖုန်းနံပါတ်များ ပြရန်
exports.getNumbersByCountry = async (req, res) => {
  try {
    const { country } = req.params;
    const numbers = await PhoneNumber.find({ country, isActive: true });
    res.render('countryNumbers', {
      title: `${country} Numbers`,
      country,
      numbers,
      user: req.session
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

// ဖုန်းနံပါတ်၏ SMS များ ပြရန်
exports.getSMSMessages = async (req, res) => {
  try {
    const { numberId } = req.params;
    const phone = await PhoneNumber.findById(numberId);

    if (!phone) {
      return res.status(404).send('Phone number not found');
    }

    const messages = await SMS.find({ phoneNumber: phone.number }).sort({ createdAt: -1 });

    res.render('messages', {
      title: `SMS for ${phone.number}`,
      phone,
      messages,
      user: req.session
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};
