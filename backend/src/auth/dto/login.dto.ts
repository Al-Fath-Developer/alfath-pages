import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  IsOptional,
} from 'class-validator';

export class LoginDto {
  // DTO (Data Transfer Object) ini digunakan untuk memvalidasi data yang diterima saat pengguna mencoba untuk login.
  // Dekorator seperti @IsEmail, @IsNotEmpty, @IsString, dan @MinLength digunakan untuk memastikan bahwa data yang diterima sesuai dengan format yang diharapkan.
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password?: string;

  @IsString()
  @IsOptional()
  mood?: string;
}
