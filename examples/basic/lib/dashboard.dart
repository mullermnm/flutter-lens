import 'package:flutter/material.dart';
class DashboardPage extends StatelessWidget {
  const DashboardPage({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Theme.of(context).brightness == Brightness.dark ? const Color(0xff161e20) : const Color(0xfff3f6f7),
    appBar: AppBar(title: const Text('Dashboard')),
    body: Padding(padding: const EdgeInsets.all(24), child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [Container(padding: const EdgeInsets.all(24), decoration: BoxDecoration(color: const Color(0xff153f42), borderRadius: BorderRadius.circular(24)), child: const Column(crossAxisAlignment: CrossAxisAlignment.start,children:[Text('Total savings',style: TextStyle(color:Colors.white70)),SizedBox(height:12),Text('\$2,450.00',style: TextStyle(color:Colors.white,fontSize:32,fontWeight:FontWeight.bold))])),
        const SizedBox(height:24), const Text('Recent activity',style: TextStyle(fontSize:20,fontWeight:FontWeight.bold)),
        const ListTile(leading: Icon(Icons.savings_outlined),title:Text('Weekly savings'),trailing:Text('+\$100')),
        const ListTile(leading: Icon(Icons.account_balance_wallet_outlined),title:Text('Deposit'),trailing:Text('+\$250')),
      ],
    )),
  );
}