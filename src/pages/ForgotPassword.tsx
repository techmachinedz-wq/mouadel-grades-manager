import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Mail, ArrowLeft, GraduationCap } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('يرجى إدخال البريد الإلكتروني');
      return;
    }

    if (!email.includes('@')) {
      toast.error('يرجى إدخال بريد إلكتروني صحيح');
      return;
    }

    setLoading(true);

    try {
      const { error } = await resetPassword(email);
      
      if (error) {
        if (error.message.includes('For security purposes')) {
          toast.error('لأسباب أمنية، يرجى الانتظار قبل إرسال طلب آخر');
        } else {
          toast.error('حدث خطأ في إرسال رابط إعادة تعيين كلمة المرور');
        }
      } else {
        setEmailSent(true);
        toast.success('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني');
      }
    } catch (error) {
      toast.error('حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4" dir="rtl">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="gradient-hero p-4 rounded-full">
                <Mail className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold gradient-hero bg-clip-text text-transparent">
              تم إرسال البريد
            </h1>
          </div>

          <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
            <CardContent className="text-center p-6">
              <p className="text-muted-foreground mb-6">
                تم إرسال رابط إعادة تعيين كلمة المرور إلى:
              </p>
              <p className="font-medium text-lg mb-6">{email}</p>
              <p className="text-sm text-muted-foreground mb-6">
                يرجى فحص بريدك الإلكتروني واتباع التعليمات لإعادة تعيين كلمة المرور.
                إذا لم تجد البريد، تحقق من مجلد الرسائل غير المرغوب فيها.
              </p>
              <div className="space-y-3">
                <Link to="/login" className="block">
                  <Button className="w-full">
                    العودة إلى تسجيل الدخول
                  </Button>
                </Link>
                <button
                  onClick={() => {
                    setEmailSent(false);
                    setEmail('');
                  }}
                  className="text-sm text-primary hover:underline"
                >
                  إرسال إلى بريد إلكتروني مختلف
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center">
          <Link to="/login">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 ml-2" />
              العودة لتسجيل الدخول
            </Button>
          </Link>
          <div className="flex justify-center mb-4">
            <div className="gradient-hero p-4 rounded-full">
              <GraduationCap className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold gradient-hero bg-clip-text text-transparent">
            نسيت كلمة المرور؟
          </h1>
          <p className="text-muted-foreground mt-2">
            لا تقلق، سنرسل لك رابط إعادة التعيين
          </p>
        </div>

        {/* Reset Form */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader>
            <CardTitle className="text-center text-xl">إعادة تعيين كلمة المرور</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="أدخل بريدك الإلكتروني"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-10"
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  سنرسل لك رابط إعادة تعيين كلمة المرور على هذا البريد
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={loading}
              >
                {loading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}
              </Button>

              <div className="text-center pt-4">
                <p className="text-sm text-muted-foreground">
                  تذكرت كلمة المرور؟{' '}
                  <Link to="/login" className="text-primary hover:underline font-medium">
                    تسجيل الدخول
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;