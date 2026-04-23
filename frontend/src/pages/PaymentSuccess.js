import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CheckCircle, Loader2 } from 'lucide-react';
import axios from 'axios';
import { API, getAuthHeader } from '../App';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (sessionId) {
      pollPaymentStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const pollPaymentStatus = async () => {
    const maxAttempts = 5;
    
    try {
      const response = await axios.get(`${API}/payments/status/${sessionId}`, { headers: getAuthHeader() });
      
      if (response.data.payment_status === 'paid') {
        setStatus('success');
        return;
      } else if (response.data.status === 'expired') {
        setStatus('failed');
        return;
      }

      if (attempts < maxAttempts) {
        setAttempts(prev => prev + 1);
        setTimeout(pollPaymentStatus, 2000);
      } else {
        setStatus('timeout');
      }
    } catch (error) {
      console.error('Failed to check payment status:', error);
      setStatus('error');
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto py-12" data-testid="payment-success-page">
        <Card className="border-[#D1E8FA] shadow-lg text-center">
          <CardHeader>
            {status === 'checking' && (
              <>
                <div className="flex justify-center mb-4">
                  <Loader2 className="h-16 w-16 text-medical-blue animate-spin" />
                </div>
                <CardTitle className="font-outfit text-2xl">Processing Payment...</CardTitle>
              </>
            )}
            {status === 'success' && (
              <>
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-medical-green/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-10 w-10 text-medical-green" />
                  </div>
                </div>
                <CardTitle className="font-outfit text-2xl text-medical-green">Payment Successful!</CardTitle>
              </>
            )}
            {(status === 'failed' || status === 'error' || status === 'timeout') && (
              <>
                <CardTitle className="font-outfit text-2xl text-red-600">Payment Failed</CardTitle>
              </>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {status === 'checking' && (
              <p className="text-base text-[#475569] font-manrope">Please wait while we verify your payment...</p>
            )}
            {status === 'success' && (
              <>
                <p className="text-base text-[#475569] font-manrope">
                  Thank you for your purchase! You're now enrolled in the course.
                </p>
                <Button
                  onClick={() => navigate('/courses')}
                  className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl"
                  data-testid="go-to-courses-button"
                >
                  Go to My Courses
                </Button>
              </>
            )}
            {(status === 'failed' || status === 'error' || status === 'timeout') && (
              <>
                <p className="text-base text-[#475569] font-manrope">
                  There was an issue processing your payment. Please try again or contact support.
                </p>
                <Button
                  onClick={() => navigate('/courses')}
                  className="bg-medical-blue hover:bg-[#256BB3] text-white rounded-xl"
                >
                  Back to Courses
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PaymentSuccess;
