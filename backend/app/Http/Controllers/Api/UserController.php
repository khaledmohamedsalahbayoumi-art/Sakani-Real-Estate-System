<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\SecurityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * عرض قائمة جميع المستخدمين
     */
    public function index()
    {
        $users = User::select('id', 'username', 'role', 'created_at', 'updated_at')
            ->latest()
            ->get();

        return response()->json($users);
    }

    /**
     * إضافة مستخدم جديد
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'current_password' => 'required|string|current_password:sanctum',
            'username' => 'required|string|max:255|unique:users,username',
            'password' => 'required|string|min:' . User::MIN_PASSWORD_LENGTH . '|max:255',
            'role'     => 'nullable|string|in:admin,moderator',
        ], self::CURRENT_PASSWORD_MESSAGES + [
            'username.required' => 'اسم المستخدم مطلوب',
            'username.unique'   => 'اسم المستخدم مسجل مسبقاً، يرجى اختيار اسم آخر',
            'password.required' => 'كلمة المرور مطلوبة',
            'password.min'      => 'يجب ألا تقل كلمة المرور عن 6 أحرف',
        ]);

        $user = User::create([
            'username' => $validated['username'],
            'password' => Hash::make($validated['password']),
            'role'     => $validated['role'] ?? 'admin',
        ]);
        SecurityLog::record('user.created', $user, ['role' => $user->role]);

        return response()->json([
            'message' => 'تم إنشاء المستخدم بنجاح',
            'user'    => [
                'id'         => $user->id,
                'username'   => $user->username,
                'role'       => $user->role,
                'created_at' => $user->created_at,
            ]
        ], 201);
    }

    /**
     * عرض مستخدم محدد
     */
    public function show(User $user)
    {
        return response()->json([
            'id'         => $user->id,
            'username'   => $user->username,
            'role'       => $user->role,
            'created_at' => $user->created_at,
        ]);
    }

    /**
     * تحديث بيانات المستخدم
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'current_password' => 'required|string|current_password:sanctum',
            'username' => 'required|string|max:255|unique:users,username,' . $user->id,
            'password' => 'nullable|string|min:' . User::MIN_PASSWORD_LENGTH . '|max:255',
            'role'     => 'nullable|string|in:admin,moderator',
        ], self::CURRENT_PASSWORD_MESSAGES + [
            'username.required' => 'اسم المستخدم مطلوب',
            'username.unique'   => 'اسم المستخدم مسجل مسبقاً، يرجى اختيار اسم آخر',
            'password.min'      => 'يجب ألا تقل كلمة المرور عن 6 أحرف',
        ]);

        $isSelf = $request->user()->is($user);
        $roleChanges = !empty($validated['role']) && $validated['role'] !== $user->role;

        // Also guarantees the system always keeps at least one admin.
        if ($isSelf && $roleChanges) {
            throw ValidationException::withMessages(['role' => 'لا يمكنك تغيير صلاحية حسابك الحالي']);
        }

        $data = [
            'username' => $validated['username'],
        ];

        if (!empty($validated['role'])) {
            $data['role'] = $validated['role'];
        }

        if (!empty($validated['password'])) {
            $data['password'] = Hash::make($validated['password']);
        }

        $user->update($data);

        if ($roleChanges || isset($data['password'])) {
            $this->signOutEverywhere($user, $isSelf ? $request->user()->currentAccessToken()->id : null);
        }

        SecurityLog::record('user.updated', $user, [
            'password_changed' => isset($data['password']),
            'role' => $user->role,
        ]);

        return response()->json([
            'message' => 'تم تحديث بيانات المستخدم بنجاح',
            'user'    => [
                'id'         => $user->id,
                'username'   => $user->username,
                'role'       => $user->role,
                'updated_at' => $user->updated_at,
            ]
        ]);
    }

    private function signOutEverywhere(User $user, ?int $exceptTokenId): void
    {
        $user->tokens()
            ->when($exceptTokenId, fn ($query, $id) => $query->whereKeyNot($id))
            ->delete();
    }

    /**
     * حذف مستخدم
     */
    public function destroy(Request $request, User $user)
    {
        if ($request->user() && $request->user()->id === $user->id) {
            return response()->json([
                'message' => 'لا يمكنك حذف حسابك الحالي أثناء تسجيل الدخول به'
            ], 403);
        }

        if (User::count() <= 1) {
            return response()->json([
                'message' => 'لا يمكن حذف المستخدم الوحيد في النظام'
            ], 422);
        }

        $request->validate([
            'current_password' => 'required|string|current_password:sanctum',
        ], self::CURRENT_PASSWORD_MESSAGES);

        $user->tokens()->delete();
        $user->delete();
        SecurityLog::record('user.deleted', $user);

        return response()->json([
            'message' => 'تم حذف المستخدم بنجاح'
        ]);
    }
}
