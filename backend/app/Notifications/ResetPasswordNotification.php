<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $token
    ) {}

    /**
     * قنوات إرسال الإشعار.
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * إنشاء رسالة البريد الإلكتروني.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $frontendUrl = rtrim(
            config('app.frontend_url', 'http://localhost:3000'),
            '/'
        );

        $resetUrl = $frontendUrl . '/reset-password?' . http_build_query([
            'token' => $this->token,
            'email' => $notifiable->getEmailForPasswordReset(),
        ]);

        return (new MailMessage)
            ->subject('استعادة كلمة المرور - Coffee ERP')
            ->greeting('مرحبًا بك في Coffee ERP')
            ->line('تلقينا طلبًا لإعادة تعيين كلمة المرور الخاصة بحسابك.')
            ->line('اضغط على الزر التالي لإنشاء كلمة مرور جديدة:')
            ->action('تغيير كلمة المرور', $resetUrl)
            ->line('هذا الرابط صالح لمدة 60 دقيقة فقط.')
            ->line('إذا لم تطلب استعادة كلمة المرور، يمكنك تجاهل هذه الرسالة.')
            ->salutation('مع تحيات فريق Coffee ERP');
    }
}
