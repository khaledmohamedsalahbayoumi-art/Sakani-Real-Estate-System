<?php

namespace App\Http\Controllers;

abstract class Controller
{
    /** For account changes that ask the signed-in admin to confirm their password. */
    protected const CURRENT_PASSWORD_MESSAGES = [
        'current_password.required' => 'اكتب كلمة المرور الحالية لحسابك للتأكيد',
        'current_password.current_password' => 'كلمة المرور الحالية غير صحيحة',
    ];
}
