import 'package:flutter/material.dart';

class AnimationPage extends StatelessWidget {
  const AnimationPage({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Synthetic animation')),
      body: Center(
        child: TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: 1),
          duration: const Duration(milliseconds: 1000),
          builder: (context, value, child) => Container(
            width: 80 + value * 160,
            height: 100,
            decoration: BoxDecoration(
              color: Color.lerp(Colors.blue, Colors.green, value),
              borderRadius: BorderRadius.circular(16),
            ),
            alignment: Alignment.center,
            child: Text((value * 100).round().toString() + '%'),
          ),
        ),
      ),
    );
  }
}
