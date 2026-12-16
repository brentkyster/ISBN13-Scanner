import java.util.Scanner;

public class ISBN13N {
	public static void main(String[] args) {
		
		Scanner sc = new Scanner(System.in);
		
		int[] ISBN = new int[13];
		int sum = 0;
		
		
		System.out.println("(Note: Include spaces in each digit!)");
		System.out.print("Enter ISBN number: ");

		
		for (int i = 0; i < ISBN.length; i++) {
			ISBN[i] = sc.nextInt();
			
			while (ISBN[i] < 0 || ISBN[i] > 9) {
				System.out.println("\nEnter a valid digit (0-9): ");
				System.out.println("Note: Include spaces in each digit!");
				ISBN[i] = sc.nextInt();
			}
		}
		
		sc.close();
		
		System.out.print("\n ISBN number: ");
		
		for (int i = 0; i < ISBN.length; i++) {
			System.out.print(ISBN[i]);
		}
		
		//ISBN CHECK
		for (int i = 0; i < ISBN.length - 1; i++) {
			if (i % 2 != 0) {
					sum += ISBN[i] * 3;
			} else {
					sum += ISBN[i];
			}
			
		}
	
	sum = (10 - (sum % 10)) % 10;
	
	System.out.println("\n\nChecking ISBN number...");
	
	if (sum == ISBN[12] && (ISBN[0] == 9) && (ISBN[1] == 7) && (ISBN[2] == 9 || ISBN[2] == 8)) {
			System.out.println("Valid ISBN number");
		} else {
			System.out.println("Invalid ISBN number");
		}
	}
}