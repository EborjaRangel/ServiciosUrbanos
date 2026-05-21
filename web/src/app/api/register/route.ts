import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { ValidationError } from "yup";
import { prisma } from "@/lib/prisma";
import { esquemaRegistro } from "@/lib/validaciones";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    await esquemaRegistro.validate(body, { abortEarly: false });

    const {
      nombre,
      apellidoPaterno,
      apellidoMaterno,
      email,
      direccion,
      telefono,
      seccion,
      password,
    } = body;

    const emailNorm = String(email).toLowerCase().trim();
    const existe = await prisma.user.findUnique({ where: { email: emailNorm } });
    if (existe) {
      return NextResponse.json(
        { error: "Ya existe una cuenta con este correo" },
        { status: 409 },
      );
    }

    const passwordHash = await hash(String(password), 12);

    await prisma.user.create({
      data: {
        nombre: String(nombre).trim(),
        apellidoPaterno: String(apellidoPaterno).trim(),
        apellidoMaterno: String(apellidoMaterno).trim(),
        email: emailNorm,
        direccion: String(direccion).trim(),
        telefono: String(telefono).trim(),
        seccion: String(seccion).trim(),
        passwordHash,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    if (e instanceof ValidationError) {
      return NextResponse.json(
        { error: e.errors[0] ?? "Datos no válidos" },
        { status: 400 },
      );
    }
    console.error(e);
    return NextResponse.json({ error: "Error al registrar" }, { status: 500 });
  }
}
