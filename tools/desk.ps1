# starts a program on its own invisible Windows desktop: it gets a real window and the real graphics chip, but nothing shows up or takes focus. Prints its pid.
Add-Type @"
using System; using System.Runtime.InteropServices;
public static class Desk {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)] public struct SI { public int cb; public string r; public string desktop; public string title; public int x,y,xs,ys,xc,yc,fill,flags; public short show, r2; public IntPtr r3,i,o,e; }
  [StructLayout(LayoutKind.Sequential)] public struct PI { public IntPtr p,t; public int pid,tid; }
  [DllImport("user32.dll", CharSet=CharSet.Unicode, SetLastError=true)] public static extern IntPtr CreateDesktopW(string n, IntPtr d, IntPtr m, int f, uint a, IntPtr s);
  [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)] public static extern bool CreateProcessW(string a, System.Text.StringBuilder c, IntPtr p, IntPtr t, bool h, uint f, IntPtr e, string d, ref SI s, out PI i);
  [DllImport("kernel32.dll")] public static extern uint WaitForSingleObject(IntPtr h, uint ms);
  public static int Start(string cmd) { CreateDesktopW("onim", IntPtr.Zero, IntPtr.Zero, 0, 0x10000000, IntPtr.Zero); SI s = new SI(); s.cb = Marshal.SizeOf(typeof(SI)); s.desktop = "winsta0\\onim"; PI i; if (!CreateProcessW(null, new System.Text.StringBuilder(cmd), IntPtr.Zero, IntPtr.Zero, false, 0, IntPtr.Zero, null, ref s, out i)) throw new Exception("CreateProcess " + Marshal.GetLastWin32Error()); Console.WriteLine(i.pid); WaitForSingleObject(i.p, 70000); return i.pid; }
}
"@
[void][Desk]::Start($env:ONIM_CMD)
