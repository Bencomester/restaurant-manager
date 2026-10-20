package hu.unideb.inf.restaurant_manager.data.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.Set;

@Entity
@Table(name = "allergen")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AllergenEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @ManyToMany(mappedBy = "allergens")
    private Set<MenuEntity> menuItems;
}
