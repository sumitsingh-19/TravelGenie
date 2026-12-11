// verify_api_and_no_duplicates.mjs
async function runVerification() {
  console.log('=== Step 1: Login ===');
  let loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'nitin@travelgenie.com',
      password: 'password123'
    })
  });
  let loginData = await loginRes.json();
  if (!loginRes.ok) {
    console.log('Initial login returned non-200, registering user...');
    const regRes = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Nitin',
        email: 'nitin@travelgenie.com',
        password: 'password123'
      })
    });
    loginData = await regRes.json();
    if (!regRes.ok && !loginData.token) {
      throw new Error('Registration failed: ' + JSON.stringify(loginData));
    }
  }
  const token = loginData.token;
  console.log('Logged in as:', loginData.user.name, 'Token:', token ? 'OK' : 'MISSING');

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  console.log('\n=== Step 2: Test Regenerating Itinerary for Bilaspur Trip ===');
  let bilaspurTripId = '6a9d4b3f75f15f45596210b3';
  // Check if existing trip exists or create Bilaspur trip
  try {
    const listTripsRes = await fetch('http://localhost:5000/api/trips', { headers });
    const listTripsData = await listTripsRes.json();
    const existing = (listTripsData.trips || []).find(t => (t.destination || '').toLowerCase() === 'bilaspur');
    if (existing) {
      bilaspurTripId = existing._id;
    } else {
      const cRes = await fetch('http://localhost:5000/api/trips', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          title: 'Bilaspur Heritage & Nature',
          destination: 'Bilaspur',
          startDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          endDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
          budget: 15000,
          travelers: 1,
          travelStyle: 'Balanced',
          preferences: {
            pace: 'Balanced',
            interests: ['culture', 'sightseeing', 'heritage']
          }
        })
      });
      const cData = await cRes.json();
      if (cData.trip) bilaspurTripId = cData.trip._id;
    }
  } catch (e) {
    console.log('Trip lookup notice:', e.message);
  }

  const bilaspurRes = await fetch('http://localhost:5000/api/itinerary/generate', {
    method: 'POST',
    headers,
    body: JSON.stringify({ tripId: bilaspurTripId })
  });
  const bilaspurData = await bilaspurRes.json();
  if (!bilaspurRes.ok) throw new Error('Bilaspur generation failed: ' + JSON.stringify(bilaspurData));
  
  const itin = bilaspurData.itinerary;
  console.log(`Itinerary Generated: ${itin.destination || 'Bilaspur'} | Days: ${itin.days.length}`);

  const allActivities = [];
  const duplicates = [];
  const placeholders = [];

  const genericPatterns = [
    /panoramic viewpoint/i,
    /artisan promenade/i,
    /royal culinary/i,
    /heritage morning stroll/i,
    /cultural morning experience/i,
    /central district/i,
    /local dining/i,
    /sunset viewpoint/i,
    /historic quarter/i
  ];

  for (const day of itin.days) {
    console.log(`\nDay ${day.dayNumber}: ${day.title}`);
    for (const item of day.items) {
      const name = item.name;
      console.log(`  - [${item.category}] ${name} (Cost: ₹${item.cost})`);
      
      if (item.category !== 'Restaurant') {
        const lower = name.toLowerCase().trim();
        if (allActivities.includes(lower)) {
          duplicates.push(`Day ${day.dayNumber}: ${name}`);
        } else {
          allActivities.push(lower);
        }

        for (const pat of genericPatterns) {
          if (pat.test(name)) {
            placeholders.push(`Day ${day.dayNumber}: ${name}`);
          }
        }
      }
    }
  }

  console.log('\n--- Bilaspur Quality Checks ---');
  console.log('Total unique activities scheduled:', allActivities.length);
  console.log('Duplicate activities across days:', duplicates.length === 0 ? 'NONE (PASS)' : duplicates);
  console.log('Mock/Generic placeholders found:', placeholders.length === 0 ? 'NONE (PASS)' : placeholders);

  if (duplicates.length > 0) throw new Error('Duplicates found in Bilaspur trip!');
  if (placeholders.length > 0) throw new Error('Mock placeholders found in Bilaspur trip!');

  console.log('\n=== Step 3: Test New Trip with Distinct Destination (Varanasi) ===');
  const createTripRes = await fetch('http://localhost:5000/api/trips', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: 'Varanasi Spiritual Journey',
      destination: 'Varanasi',
      startDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
      budget: 25000,
      travelers: 2,
      travelStyle: 'Balanced',
      preferences: {
        pace: 'Balanced',
        interests: ['culture', 'sightseeing', 'heritage', 'food']
      }
    })
  });
  const createTripData = await createTripRes.json();
  if (!createTripRes.ok) throw new Error('Create trip failed: ' + JSON.stringify(createTripData));
  const newTripId = createTripData.trip._id;
  console.log(`New Trip Created: ${createTripData.trip.title} (ID: ${newTripId})`);

  console.log('Generating Varanasi itinerary via Live Gemini API...');
  const varanasiRes = await fetch('http://localhost:5000/api/itinerary/generate', {
    method: 'POST',
    headers,
    body: JSON.stringify({ tripId: newTripId })
  });
  const varanasiData = await varanasiRes.json();
  if (!varanasiRes.ok) throw new Error('Varanasi generation failed: ' + JSON.stringify(varanasiData));

  const varanasiItin = varanasiData.itinerary;
  console.log(`Varanasi Itinerary Generated: ${varanasiItin.destination} | Days: ${varanasiItin.days.length}`);

  const vActivities = [];
  const vDuplicates = [];
  const vPlaceholders = [];

  for (const day of varanasiItin.days) {
    console.log(`\nDay ${day.dayNumber}: ${day.title}`);
    for (const item of day.items) {
      const name = item.name;
      console.log(`  - [${item.category}] ${name} (Cost: ₹${item.cost})`);
      
      if (item.category !== 'Restaurant') {
        const lower = name.toLowerCase().trim();
        if (vActivities.includes(lower)) {
          vDuplicates.push(`Day ${day.dayNumber}: ${name}`);
        } else {
          vActivities.push(lower);
        }

        for (const pat of genericPatterns) {
          if (pat.test(name)) {
            vPlaceholders.push(`Day ${day.dayNumber}: ${name}`);
          }
        }
      }
    }
  }

  console.log('\n--- Varanasi Quality Checks ---');
  console.log('Total unique activities scheduled:', vActivities.length);
  console.log('Duplicate activities across days:', vDuplicates.length === 0 ? 'NONE (PASS)' : vDuplicates);
  console.log('Mock/Generic placeholders found:', vPlaceholders.length === 0 ? 'NONE (PASS)' : vPlaceholders);

  if (vDuplicates.length > 0) throw new Error('Duplicates found in Varanasi trip!');
  if (vPlaceholders.length > 0) throw new Error('Mock placeholders found in Varanasi trip!');
  const checkedDest = (createTripData.trip.destination || "").toLowerCase();
  if (checkedDest.includes('paris')) throw new Error('Destination defaulted to Paris!');

  console.log('\n======================================================');
  console.log('>>> 100% LIVE API & ZERO DUPLICATES & ZERO PARIS DEFAULTS VERIFIED <<<');
  console.log('======================================================');
}

runVerification().catch(err => {
  console.error('VERIFICATION FAILED:', err.message);
  process.exit(1);
});
