
<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

// استخدام التخزين المحلي لأقفال المهام المجدولة
Schedule::useCache('file');

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// معالجة الحجوزات المنتهية كل دقيقة
// معطلة مؤقتًا حتى اكتمال الاختبارات
Schedule::command('inventory:expire-reservations')
    ->everyMinute()
    ->withoutOverlapping()
    ->when(fn () => false);
