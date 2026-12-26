<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * Tells the site owner that a visitor sent a reservation, a need request
 * or a contact message. All visitor text is escaped by Blade in the view.
 */
class NewSubmissionMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  string  $heading  e.g. "طلب حجز جديد"
     * @param  array<string, string|int|float|null>  $fields  label => value
     * @param  string|null  $adminUrl  deep link into the dashboard
     */
    public function __construct(
        public string $heading,
        public array $fields,
        public ?string $adminUrl = null,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->heading.' — '.config('app.name'));
    }

    public function content(): Content
    {
        return new Content(view: 'emails.new-submission');
    }
}
