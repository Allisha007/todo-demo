import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

// 定义 Todo 接口
interface Todo {
  id: number;
  content: string;
  completed: boolean;
  created_at: string;
}

// 初始化数据库（创建表如果不存在）
async function ensureTableExists() {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS todos (
        id SERIAL PRIMARY KEY,
        content TEXT NOT NULL,
        completed BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
  } catch (error) {
    console.error('初始化表失败:', error);
    throw error;
  }
}

// GET /api/todos - 获取所有待办事项，按 created_at 降序
export async function GET() {
  try {
    await ensureTableExists();
    
    const todos = await sql`
      SELECT id, content, completed, created_at 
      FROM todos 
      ORDER BY created_at DESC
    `;

    return NextResponse.json(
      {
        success: true,
        data: todos,
        count: todos.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('获取 todos 失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '获取待办事项失败，请稍后重试',
        details: error instanceof Error ? error.message : '',
      },
      { status: 500 }
    );
  }
}

// POST /api/todos - 创建新待办事项
export async function POST(request: NextRequest) {
  try {
    await ensureTableExists();
    
    const body = await request.json();
    const { content } = body;

    // 验证输入
    if (!content || typeof content !== 'string' || content.trim() === '') {
      return NextResponse.json(
        {
          success: false,
          error: '内容不能为空',
        },
        { status: 400 }
      );
    }

    const trimmedContent = content.trim();

    // 插入新 todo
    const result = await sql`
      INSERT INTO todos (content, completed)
      VALUES (${trimmedContent}, false)
      RETURNING id, content, completed, created_at
    `;

    if (!result || result.length === 0) {
      throw new Error('创建失败');
    }

    return NextResponse.json(
      {
        success: true,
        data: result[0],
        message: '待办事项创建成功',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('创建 todo 失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '创建待办事项失败，请稍后重试',
        details: error instanceof Error ? error.message : '',
      },
      { status: 500 }
    );
  }
}

// PATCH /api/todos - 更新待办事项的完成状态
export async function PATCH(request: NextRequest) {
  try {
    await ensureTableExists();
    
    const body = await request.json();
    const { id, completed } = body;

    // 验证输入
    if (typeof id !== 'number' || typeof completed !== 'boolean') {
      return NextResponse.json(
        {
          success: false,
          error: '缺少必要参数：id (number) 和 completed (boolean)',
        },
        { status: 400 }
      );
    }

    if (id <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'id 必须是正整数',
        },
        { status: 400 }
      );
    }

    // 更新 todo
    const result = await sql`
      UPDATE todos 
      SET completed = ${completed}
      WHERE id = ${id}
      RETURNING id, content, completed, created_at
    `;

    if (!result || result.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: '待办事项不存在',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: result[0],
        message: '待办事项更新成功',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('更新 todo 失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '更新待办事项失败，请稍后重试',
        details: error instanceof Error ? error.message : '',
      },
      { status: 500 }
    );
  }
}

// DELETE /api/todos - 删除待办事项
export async function DELETE(request: NextRequest) {
  try {
    await ensureTableExists();
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || !Number.isInteger(parseInt(id))) {
      return NextResponse.json(
        {
          success: false,
          error: '缺少有效的 id 参数',
        },
        { status: 400 }
      );
    }

    const todoId = parseInt(id);

    const result = await sql`
      DELETE FROM todos 
      WHERE id = ${todoId} 
      RETURNING id, content, completed, created_at
    `;

    if (!result || result.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: '待办事项不存在',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: result[0],
        message: '待办事项删除成功',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('删除 todo 失败:', error);
    return NextResponse.json(
      {
        success: false,
        error: '删除待办事项失败，请稍后重试',
        details: error instanceof Error ? error.message : '',
      },
      { status: 500 }
    );
  }
}
