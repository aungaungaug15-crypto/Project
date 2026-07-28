const express = require('express');
const router = express.Router();
const PhoneNumber = require('../models/PhoneNumber');
const Message = require('../models/Message');

// Step 1: Select Country Page
router.get('/dashboard', async (req, res) => {
    try {
        const countries = await PhoneNumber.distinct('country');
        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>TempSMS - Select Country</title>
                <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body class="bg-slate-950 text-slate-100 min-h-screen font-sans">
                <nav class="border-b border-slate-800 bg-slate-900/50 backdrop-blur p-4 sticky top-0 z-10">
                    <div class="max-w-4xl mx-auto flex justify-between items-center">
                        <h1 class="text-xl font-bold text-indigo-400">📱 TempSMS Express</h1>
                        <span class="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20">Online</span>
                    </div>
                </nav>

                <main class="max-w-4xl mx-auto p-4 md:p-6 mt-6">
                    <div class="mb-6">
                        <span class="text-xs font-semibold uppercase tracking-wider text-indigo-400">Step 1 of 3</span>
                        <h2 class="text-2xl font-bold mt-1">Select Country</h2>
                        <p class="text-slate-400 text-sm">Choose a country to get temporary numbers for SMS verification.</p>
                    </div>

                    ${countries.length === 0 ? `
                        <div class="p-8 text-center bg-slate-900 rounded-2xl border border-slate-800">
                            <p class="text-slate-400">No active countries available right now.</p>
                        </div>
                    ` : `
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            ${countries.map(c => `
                                <a href="/numbers?country=${encodeURIComponent(c)}" class="group p-5 bg-slate-900 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/50 rounded-2xl transition duration-200 flex items-center justify-between">
                                    <div class="flex items-center space-x-3">
                                        <div class="w-10 h-10 rounded-xl bg-slate-800 group-hover:bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
                                            🌐
                                        </div>
                                        <div>
                                            <h3 class="font-semibold text-lg text-white group-hover:text-indigo-300">${c}</h3>
                                            <p class="text-xs text-slate-400">Tap to view numbers</p>
                                        </div>
                                    </div>
                                    <span class="text-slate-500 group-hover:text-indigo-400 text-xl font-bold">&rarr;</span>
                                </a>
                            `).join('')}
                        </div>
                    `}
                </main>
            </body>
            </html>
        `);
    } catch (err) {
        res.status(500).send("Error loading countries: " + err.message);
    }
});

// Step 2: Select Number Page
router.get('/numbers', async (req, res) => {
    try {
        const { country } = req.query;
        if (!country) return res.redirect('/dashboard');

        const numbers = await PhoneNumber.find({ country, status: 'active' });

        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Select Number - ${country}</title>
                <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body class="bg-slate-950 text-slate-100 min-h-screen font-sans">
                <nav class="border-b border-slate-800 bg-slate-900/50 backdrop-blur p-4 sticky top-0 z-10">
                    <div class="max-w-4xl mx-auto flex justify-between items-center">
                        <a href="/dashboard" class="text-slate-400 hover:text-white text-sm font-medium">
                            &larr; Back to Countries
                        </a>
                        <h1 class="text-lg font-bold text-indigo-400">TempSMS Express</h1>
                    </div>
                </nav>

                <main class="max-w-4xl mx-auto p-4 md:p-6 mt-6">
                    <div class="mb-6">
                        <span class="text-xs font-semibold uppercase tracking-wider text-indigo-400">Step 2 of 3</span>
                        <h2 class="text-2xl font-bold mt-1">Available Numbers: ${country}</h2>
                        <p class="text-slate-400 text-sm">Select a phone number to access its OTP inbox.</p>
                    </div>

                    ${numbers.length === 0 ? `
                        <div class="p-8 text-center bg-slate-900 rounded-2xl border border-slate-800">
                            <p class="text-slate-400">No active numbers available for ${country}.</p>
                            <a href="/dashboard" class="mt-4 inline-block text-indigo-400 hover:underline text-sm">Choose another country</a>
                        </div>
                    ` : `
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            ${numbers.map(n => `
                                <div class="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-between">
                                    <div>
                                        <span class="text-xs font-semibold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">${n.country}</span>
                                        <h3 class="text-xl font-bold mt-2 text-white tracking-wide">${n.number}</h3>
                                        <p class="text-xs text-emerald-400 mt-1 flex items-center">
                                            <span class="w-2 h-2 rounded-full bg-emerald-400 inline-block mr-1.5 animate-pulse"></span> Ready to receive SMS
                                        </p>
                                    </div>
                                    <a href="/inbox/${n._id}" class="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition">
                                        Select Number
                                    </a>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </main>
            </body>
            </html>
        `);
    } catch (err) {
        res.status(500).send("Error loading numbers: " + err.message);
    }
});

// Step 3: Inbox Page
router.get('/inbox/:id', async (req, res) => {
    try {
        const phone = await PhoneNumber.findById(req.params.id);
        if (!phone) return res.status(404).send("Phone Number not found");

        const messages = await Message.find({ numberId: phone._id }).sort({ receivedAt: -1 });

        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Inbox - ${phone.number}</title>
                <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body class="bg-slate-950 text-slate-100 min-h-screen font-sans">
                <nav class="border-b border-slate-800 bg-slate-900/50 backdrop-blur p-4 sticky top-0 z-10">
                    <div class="max-w-4xl mx-auto flex justify-between items-center">
                        <a href="/numbers?country=${encodeURIComponent(phone.country)}" class="text-slate-400 hover:text-white text-sm font-medium">
                            &larr; Back to Numbers
                        </a>
                        <h1 class="text-lg font-bold text-indigo-400">TempSMS Express</h1>
                    </div>
                </nav>

                <main class="max-w-4xl mx-auto p-4 md:p-6 mt-4">
                    <div class="mb-4">
                        <span class="text-xs font-semibold uppercase tracking-wider text-indigo-400">Step 3 of 3</span>
                        <h2 class="text-2xl font-bold mt-1">Number Inbox</h2>
                    </div>

                    <div class="p-6 bg-slate-900 border border-slate-800 rounded-2xl mb-8">
                        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <span class="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 font-medium">${phone.country}</span>
                                <h3 id="numText" class="text-3xl font-extrabold text-white mt-2 tracking-wider">${phone.number}</h3>
                                <p class="text-xs text-amber-400/90 mt-1 flex items-center">
                                    <span class="w-2 h-2 rounded-full bg-amber-400 inline-block mr-1.5 animate-ping"></span> Waiting for incoming SMS...
                                </p>
                            </div>
                            <div class="flex items-center gap-2">
                                <button onclick="copyNumber()" class="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition">
                                    📋 Copy Number
                                </button>
                                <button onclick="location.reload()" class="bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold px-3 py-2.5 rounded-xl transition">
                                    🔄 Refresh
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-4">
                        <h3 class="text-lg font-bold text-slate-200">Received Messages (${messages.length})</h3>

                        ${messages.length === 0 ? `
                            <div class="p-10 text-center bg-slate-900/50 rounded-2xl border border-dashed border-slate-800">
                                <p class="text-slate-400 font-medium">No messages received yet.</p>
                                <p class="text-xs text-slate-500 mt-1">Send your OTP to <span class="text-indigo-400 font-mono">${phone.number}</span> and click Refresh.</p>
                            </div>
                        ` : `
                            <div class="space-y-3">
                                ${messages.map(m => `
                                    <div class="p-5 bg-slate-900 border border-slate-800 rounded-2xl">
                                        <div class="flex justify-between items-center mb-2">
                                            <span class="font-bold text-indigo-300 text-sm">From: ${m.sender}</span>
                                            <span class="text-xs text-slate-500">${new Date(m.receivedAt).toLocaleTimeString()}</span>
                                        </div>
                                        <p class="text-slate-200 text-base font-mono bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">${m.text}</p>
                                    </div>
                                `).join('')}
                            </div>
                        `}
                    </div>
                </main>

                <script>
                    function copyNumber() {
                        const num = document.getElementById('numText').innerText;
                        navigator.clipboard.writeText(num);
                        alert('Copied to clipboard: ' + num);
                    }
                </script>
            </body>
            </html>
        `);
    } catch (err) {
        res.status(500).send("Error loading inbox: " + err.message);
    }
});

module.exports = router;
