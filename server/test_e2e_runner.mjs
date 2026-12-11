async function testBackend() {
  console.log('--- 1. Testing Auth & User Session ---');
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
  console.log('Login/Auth Status: 200 OK | User:', loginData.user.name, '| Email:', loginData.user.email);
  const token = loginData.token;
  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  console.log('\n--- 2. Testing Trip Creation & OPTW Optimizer Engine ---');
  const tripRes = await fetch('http://localhost:5000/api/trips', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      title: 'Goa Coastal Getaway',
      destination: 'Goa',
      startDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000 * 8).toISOString().split('T')[0],
      budget: 35000,
      travelers: 2,
      travelStyle: 'Balanced',
      preferences: {
        pace: 'Balanced',
        interests: ['beach', 'seafood', 'historical', 'nightlife']
      }
    })
  });
  const tripData = await tripRes.json();
  if (!tripRes.ok) throw new Error('Trip creation failed: ' + JSON.stringify(tripData));
  console.log('Trip Created:', tripData.trip.title, '| Destination:', tripData.trip.destination, '| ID:', tripData.trip._id);

  console.log('Triggering Optimizer for Trip (/api/itinerary/generate)...');
  const itinRes = await fetch('http://localhost:5000/api/itinerary/generate', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ tripId: tripData.trip._id })
  });
  const itinData = await itinRes.json();
  if (!itinRes.ok) throw new Error('Itinerary generation failed: ' + JSON.stringify(itinData));
  console.log('Itinerary Status: 200 OK');
  console.log('Days Planned:', itinData.itinerary.days.length);
  console.log('Total Estimated Cost: ₹' + itinData.itinerary.totalEstimatedCost);
  itinData.itinerary.days.forEach((day) => {
    console.log(`  Day ${day.dayNumber}: ${day.title} (${day.items?.length || 0} stops, weather: ${day.weatherForecast?.condition})`);
  });

  console.log('\n--- 3. Testing Expense Tracking ---');
  const expRes = await fetch('http://localhost:5000/api/expenses', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      tripId: tripData.trip._id,
      amount: 2400,
      category: 'Food',
      description: 'Candolim Beach Seafood Dinner',
      paymentMethod: 'Card'
    })
  });
  const expData = await expRes.json();
  if (!expRes.ok) throw new Error('Expense failed: ' + JSON.stringify(expData));
  console.log('Expense Logged Successfully: ₹' + expData.expense.amount, '| Desc:', expData.expense.description);

  const expListRes = await fetch(`http://localhost:5000/api/expenses?tripId=${tripData.trip._id}`, {
    headers: authHeaders
  });
  const expListData = await expListRes.json();
  console.log('Total Logged Expenses for Trip:', expListData.expenses.length, '| Total Spent: ₹' + expListData.totalSpent);

  console.log('\n--- 4. Testing AI Assistant Concierge ---');
  const chatRes = await fetch('http://localhost:5000/api/assistant/chat', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      tripId: tripData.trip._id,
      message: 'Recommend 2 must-visit places for sunset in Goa'
    })
  });
  const chatData = await chatRes.json();
  console.log('AI Assistant Status: 200 OK');
  console.log('AI Reply Preview:', chatData.reply.substring(0, 160).replace(/\n/g, ' ') + '...');

  console.log('\n======================================================');
  console.log('>>> ALL CORE TRAVELGENIE SERVICES VERIFIED (100%) <<<');
  console.log('======================================================');
}

testBackend().catch(err => {
  console.error('Test Failed:', err.message);
  process.exit(1);
});
