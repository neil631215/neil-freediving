// Node.js 18+ has built-in fetch

async function testAPI() {
  try {
    const response = await fetch('http://localhost:3000/api/trpc/courses.featured');
    const data = await response.json();
    
    console.log('API Response Status:', response.status);
    console.log('API Response OK:', response.ok);
    console.log('\n=== Full Response ===');
    console.log(JSON.stringify(data, null, 2));
    
    if (data.result?.data?.json) {
      const courses = data.result.data.json;
      console.log('\n=== Courses Count ===');
      console.log('Total courses:', courses.length);
      
      if (courses.length > 0) {
        console.log('\n=== First Course ===');
        console.log('ID:', courses[0].id);
        console.log('Title:', courses[0].title);
        console.log('Featured:', courses[0].featured);
        console.log('Cover Image:', courses[0].coverImage ? 'Yes' : 'No');
      }
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAPI();
