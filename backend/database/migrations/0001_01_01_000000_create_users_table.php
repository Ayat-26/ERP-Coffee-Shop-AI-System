
<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // الجداول الخاصة بالمستخدمين موجودة مسبقًا في نظام ERP.
        // لا ننشئ جداول Laravel الافتراضية.
    }

    public function down(): void
    {
        // لا نحذف جداول المستخدمين الموجودة في نظام ERP.
    }
};
