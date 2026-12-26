<?php
/**
 * api/apply.php · van.com.pk · 24 Dec 2026
 *
 * Takes 1 application from careers.html and mails it to hr@van.com.pk, with 1 optional document.
 *   POST multipart/form-data: name, reach, message, opening, hp, openedMs, and the file field "doc".
 *   200 {ok:true, ref, doc}   422 {ok:false, field, message}   429 {ok:false, message}   500 {ok:false}
 *   "doc" in the 200 answer is what was really attached ({name, bytes}) or null: the page shows that, not its own belief.
 *   GET ?check=1 answers {ok:true, maxFileBytes, uploads}: the script runs, uploads are on, and this is the largest document it takes.
 * On any answer but 200 the page falls back to the visitor's own email app with the same message,
 * so nothing is lost.
 *
 * What it does, in order: refuse anything but POST · drop bots silently (honeypot filled, or the
 * form was open under 2.5 s) · require a name and a phone or an email · check the document (1 file,
 * PDF or Word, 5 MB at most, and the file must start the way such a file starts) · rate limit (10 per
 * connection per hour, 40 in all per hour, 150 in all per day) · mail HR. NOTHING the applicant sent is kept on this
 * server: no row, no document. The only line written is: time, reference, sent or failed, document size.
 *
 * "Sent" here means the host's mail program took the message. It does not prove the message reached
 * the inbox. Before real applicants depend on this (Ahmer), the same checks as api/enquiry.php:
 *   1. /api/ping.php says "ok", and /api/apply.php?check=1 says maxFileBytes 5242880 and uploads true.
 *   2. cPanel > Email > Email Routing for van.com.pk is REMOTE Mail Exchanger (the inboxes are on Zoho).
 *      On "Local", mail() reports success and the message lands in a mailbox on this server that nobody reads.
 *   3. info@van.com.pk (the sender, Ahmer 27 Dec 2026) exists on Zoho and somebody reads it: bounces go there.
 *   4. 1 test application with a PDF and 1 with a Word file arrive at hr@van.com.pk, in the Inbox and
 *      not in Spam, and each document opens.
 * applications.log (in ~/van-enquiries, one level above public_html) lists every reference this script
 * handed to the mail program: compare it with the HR inbox to find a message that did not arrive.
 */
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
@ini_set('display_errors', '0');                // a PHP notice must never be printed into the JSON answer
mb_internal_encoding('UTF-8');
date_default_timezone_set('Asia/Karachi');

$TO      = 'info@van.com.pk';      // TEST ONLY (Ahmer, 27 Dec 2026): put back to 'hr@van.com.pk' once the test mails arrive
$FROM    = 'info@van.com.pk';       // the sender and the bounce address (Ahmer, 27 Dec 2026; was website@)
$MAXFILE = 5 * 1024 * 1024;
$PER_IP  = 10;                                  // applications per connection per hour
$PER_ALL = 40;                                  // applications in all per hour: protects the HR inbox and the host's send quota
$PER_DAY = 150;                                 // applications in all per 24 hours
$MAXTEXT = 60000;                               // characters of message; the page checks the same number

function out($code, $arr) { http_response_code($code); exit(json_encode($arr, JSON_UNESCAPED_UNICODE)); }
function utf8($s) { return mb_check_encoding($s, 'UTF-8') ? $s : mb_convert_encoding($s, 'UTF-8', 'UTF-8'); }
function line($s, $max) {                       // 1 line of plain text: no line breaks, no control characters. The mail is plain text, so "<" stays.
    if (!is_string($s)) return '';
    $s = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', utf8($s));
    if ($s === null) $s = '';
    $s = preg_replace('/[\x{200E}\x{200F}\x{202A}-\x{202E}\x{2066}-\x{2069}]/u', '', $s);   // marks that can make text read in the wrong order
    if ($s === null) $s = '';
    return mb_substr(trim($s), 0, $max, 'UTF-8');
}
function hdr($s) { return mb_encode_mimeheader($s, 'UTF-8', 'B', "\r\n", 9); }   // a mail header that may hold Urdu, folded as RFC 2047 asks

function bytes($v) {                            // "64M" from the server settings, as a number of bytes
    $v = trim((string)$v); if ($v === '') return 0;
    $n = (float)$v; $u = strtolower(substr($v, -1));
    if ($u === 'g') $n *= 1073741824; elseif ($u === 'm') $n *= 1048576; elseif ($u === 'k') $n *= 1024;
    return (int)$n;
}
// The largest document this server takes: 5 MB, or less where the host's own settings are lower.
$limit = $MAXFILE;
foreach ([bytes(ini_get('upload_max_filesize')), bytes(ini_get('post_max_size')) - 262144] as $b) if ($b > 0 && $b < $limit) $limit = $b;
$limitMb = rtrim(rtrim(number_format($limit / 1048576, 1), '0'), '.');
$tooBig  = "The document is larger than $limitMb MB. Choose a smaller file, or remove the file and send without it.";
$notDoc  = 'This file is not Word or PDF. Choose a Word or PDF file, or remove the file and send without it.';
$uploads = (bool)ini_get('file_uploads');

// The go-live check: /api/apply.php?check=1 says the script runs, uploads are on, and how large a document it takes.
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['check'])) out(200, ['ok' => true, 'maxFileBytes' => $uploads ? $limit : 0, 'uploads' => $uploads]);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(405, ['ok' => false]);

// A post larger than the server allows arrives empty. Say why, instead of "nothing arrived".
if (empty($_POST) && empty($_FILES) && (int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 0)
    out(422, ['ok' => false, 'field' => 'doc', 'message' => $tooBig]);

$hp   = is_string($_POST['hp'] ?? '') ? trim($_POST['hp'] ?? '') : 'x';
$open = is_scalar($_POST['openedMs'] ?? 0) ? (int)($_POST['openedMs'] ?? 0) : 0;
if ($hp !== '' || $open < 2500) out(200, ['ok' => true, 'ref' => null]);   // a bot is told "ok" and nothing is sent; the page treats a missing reference as "not sent"

$name    = line($_POST['name'] ?? '', 120);
$reach   = line($_POST['reach'] ?? '', 160);
$opening = line($_POST['opening'] ?? '', 200);
$message = is_string($_POST['message'] ?? null) ? utf8($_POST['message']) : '';
$message = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $message);
if ($message === null) $message = '';
$message = trim(str_replace(["\r\n", "\r"], "\n", $message));
if (mb_strlen($message, 'UTF-8') > $MAXTEXT)   // never cut a message silently: say so, and the applicant decides
    out(422, ['ok' => false, 'field' => 'message', 'message' => 'Your answers are longer than the website can send. Shorten them, or put them in a document and attach it.']);

if ($name === '') out(422, ['ok' => false, 'field' => 'name', 'message' => 'Tell us your name.']);
// The contact may hold an email among other words ("ali@gmail.com / 0300 1234567"): find it, so HR can press Reply.
$replyTo = '';
if (preg_match('/[A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}/', $reach, $mm) && filter_var($mm[0], FILTER_VALIDATE_EMAIL)) $replyTo = $mm[0];
$digits = preg_match_all('/[0-9\x{0660}-\x{0669}\x{06F0}-\x{06F9}]/u', $reach);
if ($replyTo === '' && $digits < 7) out(422, ['ok' => false, 'field' => 'reach', 'message' => 'Give us a phone number or an email.']);

// The document: optional, 1 file, PDF or Word, 5 MB at most.
$att = null;
if (count($_FILES) > 1 || (isset($_FILES['doc']) && is_array($_FILES['doc']['error'])))
    out(422, ['ok' => false, 'field' => 'doc', 'message' => 'Attach 1 document, Word or PDF.']);
if (isset($_FILES['doc']) && $_FILES['doc']['error'] !== UPLOAD_ERR_NO_FILE) {
    $d = $_FILES['doc'];
    if ($d['error'] === UPLOAD_ERR_INI_SIZE || $d['error'] === UPLOAD_ERR_FORM_SIZE || (int)$d['size'] > $limit)
        out(422, ['ok' => false, 'field' => 'doc', 'message' => $tooBig]);
    if ($d['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($d['tmp_name']) || (int)$d['size'] < 1)
        out(422, ['ok' => false, 'field' => 'doc', 'message' => 'The document did not arrive whole. Choose it again.']);
    $ext  = strtolower(pathinfo((string)$d['name'], PATHINFO_EXTENSION));
    $data = (string)file_get_contents($d['tmp_name']);
    $head = substr($data, 0, 1024);
    $good = false;
    if ($ext === 'pdf')  $good = strpos($head, '%PDF-') !== false;                                   // a PDF may have a few stray bytes before its mark
    if ($ext === 'docx') $good = strncmp($head, "PK\x03\x04", 4) === 0 && strpos($data, 'word/') !== false && strpos($data, '[Content_Types].xml') !== false;   // a Word file is a zip that holds a word/ folder and a content list
    if ($ext === 'doc')  $good = strncmp($head, "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1", 8) === 0;
    if (!$good) out(422, ['ok' => false, 'field' => 'doc', 'message' => $notDoc]);
    $types = ['pdf' => 'application/pdf', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'doc' => 'application/msword'];
    $base = preg_replace('/[^A-Za-z0-9 ._-]+/', '', pathinfo((string)$d['name'], PATHINFO_FILENAME));
    $base = trim(substr((string)$base, 0, 60), ' .');
    $att = ['base' => $base !== '' ? $base : 'document', 'ext' => $ext, 'type' => $types[$ext], 'data' => $data, 'size' => (int)$d['size'],
            'given' => line(pathinfo((string)$d['name'], PATHINFO_BASENAME), 120)];
    unset($data);
}

// Rate limit, under a lock so that posts arriving together are counted one by one. The file holds times only,
// under a salted hash of the address. If the folder cannot be written, the application still goes: an applicant
// is never turned away because of a folder.
$dir = dirname((string)$_SERVER['DOCUMENT_ROOT']) . '/van-enquiries';
if (!is_dir($dir)) @mkdir($dir, 0700, true);
$canWrite = is_dir($dir) && is_writable($dir);
$ip = (string)($_SERVER['REMOTE_ADDR'] ?? '0'); $now = time();
if ($canWrite) {
    if (!is_file("$dir/.htaccess")) @file_put_contents("$dir/.htaccess", "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    $saltFile = "$dir/apply-salt.txt";
    if (!is_file($saltFile)) @file_put_contents($saltFile, bin2hex(random_bytes(16)), LOCK_EX);
    $salt = (string)@file_get_contents($saltFile);
    $key  = substr(hash('sha256', $salt . '|' . $ip), 0, 24);
    $fh = @fopen("$dir/ratelimit-apply.json", 'c+');
    $locked = false;
    if ($fh) for ($i = 0; $i < 20 && !($locked = flock($fh, LOCK_EX | LOCK_NB)); $i++) usleep(100000);   // wait 2 s at most for the lock; an applicant is never held up by it
    if ($locked) {
        $hits = json_decode((string)stream_get_contents($fh), true);
        if (!is_array($hits)) $hits = [];
        $hour = 0; $day = 0; $mine = 0;
        foreach ($hits as $k => $v) {                               // forget every time older than 24 hours
            $v = array_values(array_filter((array)$v, function ($t) use ($now) { return is_int($t) && $t > $now - 86400; }));
            if (!$v) { unset($hits[$k]); continue; }
            $hits[$k] = $v; $day += count($v);
            $h = count(array_filter($v, function ($t) use ($now) { return $t > $now - 3600; }));
            $hour += $h; if ($k === $key) $mine = $h;
        }
        $over = $mine >= $PER_IP || $hour >= $PER_ALL || $day >= $PER_DAY;
        if (!$over) $hits[$key][] = $now;
        ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($hits)); fflush($fh); flock($fh, LOCK_UN); fclose($fh);
        if ($over) out(429, ['ok' => false, 'message' => 'Many applications came through the website in the last hour. Please send this one from your email app.']);
    } elseif ($fh) fclose($fh);
}

// The mail: plain text, and the document as an attachment.
$ref  = 'APP-' . date('Y') . '-' . strtoupper(substr(md5($now . $ip . $name . mt_rand()), 0, 6));
if ($att) $att['name'] = $ref . ' ' . $att['base'] . '.' . $att['ext'];
$how  = $replyTo !== ''
      ? "How to reply: press Reply. Your reply goes to $replyTo."
      : "How to reply: this applicant gave a phone number and no email. Call or message the number in \"Reach me at\" below. A reply to this email does not reach the applicant.";
$body = "Application from the careers page\nReference: $ref\nSent: " . date('j M Y, H:i') . " (Pakistan time)\n$how\n"
      . ($att ? "Document attached: {$att['name']} (" . max(1, (int)round($att['size'] / 1024)) . " KB). File name as the applicant typed it: \"{$att['given']}\"\n" : "Document attached: none\n")
      . "\n----- Everything below this line was typed by the applicant -----\n\n"
      . ($message !== '' ? $message : "Name: $name\nReach me at: $reach") . "\n";
$subject = 'Application' . ($opening !== '' ? ' for ' . $opening : '') . ' from ' . $name . ' [' . $ref . ']';
$bnd = 'van-' . md5(uniqid((string)mt_rand(), true));
$headers = "From: VAN website <$FROM>\r\n"
         . 'Reply-To: ' . ($replyTo !== '' ? $replyTo : $TO) . "\r\n"      // with no applicant email, Reply stays inside HR instead of going to the website's own address
         . "MIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary=\"$bnd\"\r\n";
$mime = "--$bnd\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
      . chunk_split(base64_encode($body)) . "\r\n";
if ($att) {
    $mime .= "--$bnd\r\nContent-Type: {$att['type']}; name=\"{$att['name']}\"\r\n"
           . "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$att['name']}\"\r\n\r\n"
           . chunk_split(base64_encode($att['data'])) . "\r\n";
}
$mime .= "--$bnd--\r\n";

$sent = @mail($TO, hdr($subject), $mime, $headers, "-f$FROM");
if ($canWrite) @file_put_contents("$dir/applications.log", date('c') . " $ref " . ($sent ? 'sent' : 'FAILED') . ' doc=' . ($att ? $att['size'] : 0) . "\n", FILE_APPEND | LOCK_EX);
if (!$sent) out(500, ['ok' => false]);
out(200, ['ok' => true, 'ref' => $ref, 'doc' => $att ? ['name' => $att['given'], 'bytes' => $att['size']] : null]);
