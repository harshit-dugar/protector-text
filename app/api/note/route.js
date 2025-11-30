import { NextResponse } from "next/server";
import { dbConnect } from "../../../lib/mongoose";
import Note from "../../../models/note";
import bcrypt from 'bcryptjs';

export async function GET(request){
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');

  if (!slug) return NextResponse.json({ error: 'Slug required' }, { status: 400 });

  await dbConnect();
  const note = await Note.findOne({ slug });

  return NextResponse.json({ exists: !!note });
}

export async function POST(request) {
  try {
    const { slug, password } = await request.json();
    await dbConnect();

    const note = await Note.findOne({ slug });

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 });
    }

    // Verify Password Hash
    const isMatch = await bcrypt.compare(password, note.passwordHash);

    if (!isMatch) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    return NextResponse.json({ content: note.content,iv: note.iv,
      salt: note.salt });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { slug, password, content, iv, salt } = await request.json();
    if (!slug || !password || !content || !iv || !salt) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await dbConnect();
    let note = await Note.findOne({ slug });

    if (note) {
      // update existing – verify password
      const isMatch = await bcrypt.compare(password, note.passwordHash);
      if (!isMatch) {
        return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
      }
      note.content = content;
      note.iv = iv;
      note.salt = salt;
      note.updatedAt = new Date();
      await note.save();
      return NextResponse.json({ message: "Updated successfully" });
    } else {
      // create new
      const passwordHash = await bcrypt.hash(password, 10);
      note = await Note.create({
        slug,
        passwordHash,
        content,
        iv,
        salt,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      return NextResponse.json({ message: "Created successfully" }, { status: 201 });
    }
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/note  -> delete
// body: { slug, password }
export async function DELETE(request) {
  try {
    const { slug, password } = await request.json();
    if (!slug || !password) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    await dbConnect();
    const note = await Note.findOne({ slug });
    if (!note) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const isMatch = await bcrypt.compare(password, note.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

    await Note.deleteOne({ slug });
    return NextResponse.json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}