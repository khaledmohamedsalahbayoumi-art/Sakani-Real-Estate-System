<?php

namespace App\Http\Controllers\Api\Concerns;

use App\Models\User;
use App\Support\LeadStage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Follow-up shared by reservations and need requests. */
trait ManagesLeads
{
    /** Permission that lets a supervisor work on this kind of request. */
    abstract protected function leadPermission(): string;

    abstract protected function findLead(int|string $id): Model;

    /** Staff who can be made responsible for a request. */
    public function assignees()
    {
        return response()->json(
            User::orderBy('username')->get()
                ->filter(fn (User $user) => $user->hasPermission($this->leadPermission()))
                ->map(fn (User $user) => $user->only(['id', 'username', 'position']))
                ->values()
        );
    }

    public function notes($id)
    {
        return response()->json($this->findLead($id)->staffNotes()->latest('id')->get());
    }

    public function storeNote(Request $request, $id)
    {
        $validated = $request->validate(['body' => 'required|string|max:2000']);

        $note = $this->findLead($id)->staffNotes()->create([
            'body' => $validated['body'],
            'user_id' => $request->user()->id,
            'author' => $request->user()->username,
        ]);

        return response()->json(['message' => 'Note added successfully', 'data' => $note], 201);
    }

    /** The lock keeps two supervisors from both taking the same free request. */
    protected function updateLead(Request $request, Builder $query, int|string $id, array $extraRules = []): Model
    {
        return DB::transaction(function () use ($request, $query, $id, $extraRules) {
            $lead = $query->lockForUpdate()->findOrFail($id);
            $lead->update($this->validateLead($request, $lead, $extraRules));

            return $lead;
        });
    }

    /** @return array<string, mixed> validated follow-up fields present in the request */
    private function validateLead(Request $request, Model $lead, array $extraRules): array
    {
        $validated = $request->validate([
            'status' => ['sometimes', 'required', Rule::in(array_keys(LeadStage::LABELS))],
            'assigned_to' => 'sometimes|nullable|integer|exists:users,id',
            'follow_up_at' => 'sometimes|nullable|date_format:Y-m-d',
        ] + $extraRules);

        if (array_key_exists('assigned_to', $validated)) {
            $this->checkAssignment($request->user(), $lead->assigned_to, $validated['assigned_to']);
        }

        return $validated;
    }

    /**
     * Admins give requests to anyone who can open them. A supervisor may take a
     * free request or give up their own, never touch a colleague's.
     */
    private function checkAssignment(User $actor, ?int $current, ?int $next): void
    {
        if ($next === $current) {
            return;
        }

        if ($next !== null && ! User::find($next)->hasPermission($this->leadPermission())) {
            throw ValidationException::withMessages(['assigned_to' => 'الموظف ده مالوش صلاحية على الطلبات دي']);
        }

        $isOwnMove = in_array($current, [null, $actor->id], true) && in_array($next, [null, $actor->id], true);
        abort_unless($actor->isAdmin() || $isOwnMove, 403, 'مدير النظام بس اللي يقدر يوزع الطلبات على الموظفين');
    }
}
