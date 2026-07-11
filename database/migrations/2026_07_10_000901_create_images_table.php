<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
 public function up(): void
{
    Schema::create('images', function (Blueprint $table) {
        $table->id();
        $table->string('url'); // Guarda la ruta del archivo
        $table->unsignedBigInteger('imageable_id');   // ID del producto relacionado
        $table->string('imageable_type');             // Clase del modelo relacionado (App\Models\Product)
        $table->timestamps();
    });
}
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('images');
    }
};


