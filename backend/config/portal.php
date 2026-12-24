<?php

return [

    // The administrator created by `php artisan db:seed`.
    'admin' => [
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],

    // Interpreter for the brochure parser. It needs the packages in
    // requirements.txt, so point it at the virtual environment you installed them in.
    'python' => env('PYTHON_BIN', PHP_OS_FAMILY === 'Windows' ? 'python' : 'python3'),

];
