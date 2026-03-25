Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
projectDir = fso.BuildPath(baseDir, "backend")

vbsLogPath = baseDir & "\vbs_execution.log"
npmLogPath = baseDir & "\npm_startup.log"

Set logStream = fso.OpenTextFile(vbsLogPath, 8, True)
logStream.WriteLine "========================================="
logStream.WriteLine "Iniciando execucao em: " & Now
logStream.WriteLine "Diretorio base: " & baseDir
logStream.WriteLine "Diretorio alvo do backend: " & projectDir

' 1. Executa a instalacao visivelmente e pausa o script ate terminar (parametro True)
installCommand = "cmd.exe /c title Instalando Dependencias (House-Transactions) && cd /d """ & projectDir & """ && npm install"
logStream.WriteLine "Executando instalacao: " & installCommand

On Error Resume Next
WshShell.Run installCommand, 1, True
If Err.Number <> 0 Then
    logStream.WriteLine "FALHA CRITICA NA INSTALACAO: " & Err.Description
    Err.Clear
End If
On Error GoTo 0

' 2. Apos o fim da instalacao, dispara a inicializacao do servidor de forma oculta (parametro False)
startCommand = "cmd.exe /c cd /d """ & projectDir & """ && npm start > """ & npmLogPath & """ 2>&1"
logStream.WriteLine "Comando de start: " & startCommand
WshShell.Run startCommand, 0, False

startupFolder = WshShell.SpecialFolders("Startup")
startupShortcutPath = fso.BuildPath(startupFolder, "TransactionsServer.lnk")

If Not fso.FileExists(startupShortcutPath) Then
    Set startupShortcut = WshShell.CreateShortcut(startupShortcutPath)
    startupShortcut.TargetPath = WScript.ScriptFullName
    startupShortcut.WorkingDirectory = baseDir
    startupShortcut.Description = "Inicializador do Backend"
    startupShortcut.Save
    logStream.WriteLine "Atalho de inicializacao criado com sucesso."
End If

desktopFolder = WshShell.SpecialFolders("Desktop")
qrShortcutPath = fso.BuildPath(desktopFolder, "House-Transactions QR.lnk")
iconPath = fso.BuildPath(baseDir, "icone.ico")

If Not fso.FileExists(qrShortcutPath) Then
    Set qrShortcut = WshShell.CreateShortcut(qrShortcutPath)
    qrShortcut.TargetPath = "explorer.exe"
    qrShortcut.Arguments = "http://localhost:3000/qr"
    qrShortcut.Description = "Acesso ao QR code do painel de transacoes"
    
    If fso.FileExists(iconPath) Then
        qrShortcut.IconLocation = iconPath & ", 0"
        logStream.WriteLine "Atalho do QR Code criado com icone customizado."
    Else
        logStream.WriteLine "Atalho do QR Code criado, mas icone.ico nao foi encontrado na raiz."
    End If
    
    qrShortcut.Save
End If

logStream.WriteLine "Execucao concluida."
logStream.Close

msg = "Instalacao concluida e servico inicializado em background." & vbCrLf & vbCrLf & _
      "Deseja abrir http://localhost:3000/qr agora?"
      
response = MsgBox(msg, vbYesNo + vbInformation, "Status do Servidor")

If response = vbYes Then
    WScript.Sleep 2000
    WshShell.Run "http://localhost:3000/qr"
End If

Set WshShell = Nothing
Set fso = Nothing