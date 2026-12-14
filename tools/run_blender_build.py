"""Send the checked-in Blender builder to the user's connected Blender MCP."""
import asyncio, json, os, shutil
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

CODEX_HOME=os.path.join(os.path.expanduser('~'),'.codex')
UV=shutil.which('uv') or os.path.join(CODEX_HOME,'bin','uv.exe')
MCP_DIR=os.path.join(CODEX_HOME,'blender_mcp','mcp')
PY_DIR=os.path.join(CODEX_HOME,'uv-python')
CACHE=os.path.join(CODEX_HOME,'uv-cache')
ENV=os.environ.copy(); ENV.update({'UV_CACHE_DIR':CACHE,'UV_PYTHON_INSTALL_DIR':PY_DIR,'UV_LINK_MODE':'copy'})
PARAMS=StdioServerParameters(command=UV,args=[
    '--directory',MCP_DIR,'run','--no-project','--python','3.12',
    '--with','mcp[cli]>=1.2.0,<2','--with','pyyaml','--with','docutils',
    'python','-m','blmcp'],env=ENV)
BUILDER=os.path.join(os.path.dirname(os.path.abspath(__file__)),'blender_build_town.py')
CODE="__file__="+repr(BUILDER)+"\nexec(compile(open(__file__, encoding='utf-8').read(), __file__, 'exec'))"

async def main():
    async with stdio_client(PARAMS) as (read,write):
        async with ClientSession(read,write) as session:
            await session.initialize()
            available=await session.list_tools()
            tool=next((t for t in available.tools if t.name=='execute_blender_code'),None)
            if tool is None: raise RuntimeError('Connected Blender MCP has no execute_blender_code tool')
            result=await session.call_tool(tool.name,{'code':CODE})
            print(json.dumps({'tool':tool.name,'isError':result.isError,'content':[getattr(c,'text',str(c)) for c in result.content]},ensure_ascii=False))

asyncio.run(main())
