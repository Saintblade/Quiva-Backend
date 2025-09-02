// src/test-waitlist.ts
import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api/waitlist';

class WaitlistTester {
  // Test joining the waitlist
  async testJoinWaitlist(email: string): Promise<void> {
    try {
      console.log(`\n📧 Testing waitlist signup for: ${email}`);
      
      const response = await axios.post(`${BASE_URL}/join`, {
        email
      });

      console.log('✅ Success:', response.data);
      console.log(`   Position: #${response.data.data?.position}`);
      console.log('   Check your email for verification link!');
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Error:', error.response?.data || error.message);
      throw error;
    }
  }

  // Test checking status
  async testCheckStatus(email: string): Promise<void> {
    try {
      console.log(`\n🔍 Checking status for: ${email}`);
      
      const response = await axios.get(`${BASE_URL}/status`, {
        params: { email }
      });

      console.log('✅ Status:', response.data.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Error:', error.response?.data || error.message);
      throw error;
    }
  }

  // Test verification (you'll need the token from the email)
  async testVerifyEmail(token: string): Promise<void> {
    try {
      console.log(`\n✅ Testing email verification with token`);
      
      const response = await axios.get(`${BASE_URL}/verify/${token}`);

      console.log('✅ Verification successful:', response.data);
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Error:', error.response?.data || error.message);
      throw error;
    }
  }

  // Test getting stats (admin)
  async testGetStats(): Promise<void> {
    try {
      console.log(`\n📊 Getting waitlist statistics`);
      
      const response = await axios.get(`${BASE_URL}/stats`);

      console.log('✅ Stats:', JSON.stringify(response.data.data, null, 2));
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Error:', error.response?.data || error.message);
      throw error;
    }
  }

  // Run all tests
  async runTests(): Promise<void> {
    console.log('🚀 Starting Waitlist Tests...');
    console.log('=' .repeat(50));

    const testEmail = "toyinazeez2021@gmail.com";

    try {
      // Test 1: Join waitlist
      await this.testJoinWaitlist(testEmail);
      
      // Wait a bit
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Test 2: Check status
      await this.testCheckStatus(testEmail);
      
      // Test 3: Try to join again (should resend verification)
      console.log('\n🔄 Testing duplicate signup (should resend email)');
      await this.testJoinWaitlist(testEmail);
      
      // Test 4: Get stats
      await this.testGetStats();
      
      // Test 5: Invalid email
      console.log('\n❌ Testing invalid email');
      try {
        await this.testJoinWaitlist('invalid-email');
      } catch (e) {
        console.log('   Expected error for invalid email');
      }
      
      console.log('\n' + '='.repeat(50));
      console.log('✅ All tests completed!');
      console.log('\n📧 Check the email for verification link');
      console.log('   Copy the token from the link and run:');
      console.log(`   npm run test-verify TOKEN_HERE`);
      
    } catch (error) {
      console.error('\n💥 Test suite failed:', error);
      process.exit(1);
    }
  }
}

// CLI execution
if (require.main === module) {
  const tester = new WaitlistTester();
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case 'join':
      const email = args[1];
      if (!email) {
        console.error('Please provide an email: npm run test-waitlist join email@example.com');
        process.exit(1);
      }
      tester.testJoinWaitlist(email).catch(console.error);
      break;
      
    case 'verify':
      const token = args[1];
      if (!token) {
        console.error('Please provide a token: npm run test-waitlist verify TOKEN');
        process.exit(1);
      }
      tester.testVerifyEmail(token).catch(console.error);
      break;
      
    case 'status':
      const statusEmail = args[1];
      if (!statusEmail) {
        console.error('Please provide an email: npm run test-waitlist status email@example.com');
        process.exit(1);
      }
      tester.testCheckStatus(statusEmail).catch(console.error);
      break;
      
    case 'stats':
      tester.testGetStats().catch(console.error);
      break;
      
    default:
      tester.runTests().catch(console.error);
  }
}

export default WaitlistTester;