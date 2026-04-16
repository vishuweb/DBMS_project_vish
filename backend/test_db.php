<?php
try {
    $pdo = new PDO('mysql:host=127.0.0.1;port=3306;dbname=dbms_project', 'root', '');
    echo "Connected 127.0.0.1 successfully\n";
} catch (PDOException $e) {
    echo "Connection failed 127.0.0.1: " . $e->getMessage() . "\n";
}
try {
    $pdo2 = new PDO('mysql:host=localhost;port=3306;dbname=dbms_project', 'root', '');
    echo "Connected localhost successfully\n";
} catch (PDOException $e) {
    echo "Connection failed localhost: " . $e->getMessage() . "\n";
}
?>
