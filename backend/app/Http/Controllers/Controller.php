<?php

namespace App\Http\Controllers;

abstract class Controller
{
    /** Egyptian mobile number typed by a visitor in the public forms. */
    protected const VISITOR_PHONE_RULE = 'required|string|digits:11';

    /** For account changes that ask the signed-in admin to confirm their password. */
    protected const CURRENT_PASSWORD_MESSAGES = [
        'current_password.required' => 'اكتب كلمة المرور الحالية لحسابك للتأكيد',
        'current_password.current_password' => 'كلمة المرور الحالية غير صحيحة',
    ];
}
